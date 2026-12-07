import crypto from "node:crypto";
import FeedbackFactory from "../models/Feedback.js";
import User from "../models/user.js";
import connectAdminDB from "../config/adminDB.js";
import cloudinary from "../config/cloudinary.js";
import { logActivity } from "../services/adminActivity.js";

const categories = ["Bug Report", "Feature Request", "Recommendation Issue", "AI Clothing Classification Issue", "Weather-Related Issue", "UI/UX Issue", "General Feedback"];
const statuses = ["Pending", "In Review", "Resolved", "Closed"];
const priorities = ["Low", "Medium", "High"];
const getFeedback = async () => FeedbackFactory(await connectAdminDB());
const toUserReport = (report) => ({ reportId: report.reportId, category: report.category, subject: report.subject, description: report.description, attachmentUrl: report.attachmentUrl, priority: report.priority, status: report.status, adminResponse: report.adminResponse, createdAt: report.createdAt, updatedAt: report.updatedAt });
const uploadScreenshot = (buffer) => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: "outfitmuse/feedback", resource_type: "image" }, (error, result) => error ? reject(error) : resolve(result));
    stream.end(buffer);
});
const validImageSignature = (buffer, mime) => {
    if (mime === "image/jpeg") return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (mime === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (mime === "image/webp") return buffer.length > 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
    return false;
};

export async function submitFeedback(req, res) {
    try {
        const { category, subject, description } = req.body || {};
        if (!categories.includes(category)) return res.status(400).json({ message: "Choose a valid feedback category." });
        if (typeof subject !== "string" || subject.trim().length < 3 || subject.trim().length > 160) return res.status(400).json({ message: "Subject must be between 3 and 160 characters." });
        if (typeof description !== "string" || description.trim().length < 10 || description.trim().length > 5000) return res.status(400).json({ message: "Description must be between 10 and 5000 characters." });
        const user = await User.findById(req.user.id).select("name email");
        if (!user) return res.status(404).json({ message: "User account not found." });
        let attachmentUrl = "", attachmentPublicId = "";
        if (req.file) {
            if (!validImageSignature(req.file.buffer, req.file.mimetype)) return res.status(400).json({ message: "Screenshot contents must be a valid JPG, PNG, or WEBP image." });
            if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return res.status(503).json({ message: "Screenshot storage is not configured." });
            const uploaded = await uploadScreenshot(req.file.buffer);
            attachmentUrl = uploaded.secure_url;
            attachmentPublicId = uploaded.public_id;
        }
        const Feedback = await getFeedback();
        const reportId = `OM-${new Date().getFullYear()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
        const report = await Feedback.create({ reportId, userId: user._id, userName: user.name, userEmail: user.email, category, subject: subject.trim(), description: description.trim(), attachmentUrl, attachmentPublicId });
        void logActivity({ type: "Feedback Submitted", userId: user._id, userName: user.name, description: `Submitted report ${report.reportId}.`, metadata: { reportId: report.reportId } });
        return res.status(201).json({ message: "Your report has been submitted.", report: toUserReport(report) });
    } catch (error) {
        console.error("Feedback submission failed:", error.message);
        return res.status(500).json({ message: "Could not submit feedback." });
    }
}

export async function listMyFeedback(req, res) {
    try {
        const Feedback = await getFeedback();
        const reports = await Feedback.find({ userId: req.user.id, archivedAt: null }).sort({ createdAt: -1 }).lean();
        return res.json({ reports: reports.map(toUserReport) });
    } catch (error) { return res.status(500).json({ message: "Could not load your reports." }); }
}

export async function listFeedback(req, res) {
    try {
        const Feedback = await getFeedback();
        const { search = "", category, status, priority, archived = "false", page = 1, limit = 20, sort = "newest" } = req.query;
        const filter = { archivedAt: archived === "true" ? { $ne: null } : null };
        if (category && categories.includes(category)) filter.category = category;
        if (status && statuses.includes(status)) filter.status = status;
        if (priority && priorities.includes(priority)) filter.priority = priority;
        if (search.trim()) { const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); filter.$or = [{ reportId: rx }, { userName: rx }, { userEmail: rx }, { subject: rx }]; }
        const pageNum = Math.max(1, Number.parseInt(page, 10) || 1), pageSize = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
        const [reports, total] = await Promise.all([Feedback.find(filter).sort({ createdAt: sort === "oldest" ? 1 : -1 }).skip((pageNum - 1) * pageSize).limit(pageSize).lean(), Feedback.countDocuments(filter)]);
        return res.json({ reports, pagination: { page: pageNum, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
    } catch (error) { return res.status(500).json({ message: "Could not load reports." }); }
}

export async function updateFeedback(req, res) {
    try {
        const allowed = {};
        const { status, priority, adminResponse, adminNotes } = req.body || {};
        if (status !== undefined) { if (!statuses.includes(status)) return res.status(400).json({ message: "Invalid report status." }); allowed.status = status; }
        if (priority !== undefined) { if (!priorities.includes(priority)) return res.status(400).json({ message: "Invalid priority." }); allowed.priority = priority; }
        if (adminResponse !== undefined) { if (typeof adminResponse !== "string" || adminResponse.length > 5000) return res.status(400).json({ message: "Admin response is too long." }); allowed.adminResponse = adminResponse.trim(); }
        if (adminNotes !== undefined) { if (typeof adminNotes !== "string" || adminNotes.length > 5000) return res.status(400).json({ message: "Admin notes are too long." }); allowed.adminNotes = adminNotes.trim(); }
        if (!Object.keys(allowed).length) return res.status(400).json({ message: "No supported report updates were provided." });
        const Feedback = await getFeedback();
        const report = await Feedback.findOneAndUpdate({ reportId: req.params.reportId }, { $set: allowed }, { returnDocument: "after", runValidators: true });
        if (!report) return res.status(404).json({ message: "Report not found." });
        void logActivity({ type: "Feedback Status Updated", description: `Updated report ${report.reportId}.`, metadata: { reportId: report.reportId, fields: Object.keys(allowed) } });
        return res.json({ report });
    } catch (error) { return res.status(500).json({ message: "Could not update report." }); }
}

export async function archiveFeedback(req, res) {
    try {
        const Feedback = await getFeedback();
        const report = await Feedback.findOneAndUpdate({ reportId: req.params.reportId }, { $set: { archivedAt: new Date() } }, { returnDocument: "after" });
        if (!report) return res.status(404).json({ message: "Report not found." });
        return res.json({ message: "Report archived." });
    } catch { return res.status(500).json({ message: "Could not archive report." }); }
}

export async function feedbackSummary(req, res) {
    try {
        const Feedback = await getFeedback();
        const [total, status, categoriesData, prioritiesData, weekly] = await Promise.all([
            Feedback.countDocuments({ archivedAt: null }),
            Feedback.aggregate([{ $match: { archivedAt: null } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
            Feedback.aggregate([{ $match: { archivedAt: null } }, { $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
            Feedback.aggregate([{ $match: { archivedAt: null } }, { $group: { _id: "$priority", count: { $sum: 1 } } }]),
            Feedback.aggregate([{ $match: { archivedAt: null, createdAt: { $gte: new Date(Date.now() - 12 * 7 * 86400000) } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }])
        ]);
        const map = Object.fromEntries(status.map(({ _id, count }) => [_id, count]));
        return res.json({ total, statuses: Object.fromEntries(statuses.map((key) => [key, map[key] || 0])), categories: categoriesData.map(({ _id, count }) => ({ name: _id, value: count })), priorities: prioritiesData.map(({ _id, count }) => ({ name: _id, value: count })), weekly: weekly.map(({ _id, count }) => ({ date: _id, count })), highPriorityOpen: await Feedback.countDocuments({ archivedAt: null, priority: "High", status: { $in: ["Pending", "In Review"] } }) });
    } catch { return res.status(500).json({ message: "Could not load feedback analytics." }); }
}
