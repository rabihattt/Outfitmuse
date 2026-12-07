import mongoose from "mongoose";
import User from "../models/user.js";
import Wardrobe from "../models/wardrobe.js";
import StyleProfile from "../models/StyleProfile.js";
import RecommendationFeedback from "../models/RecommendationFeedback.js";
import connectAdminDB from "../config/adminDB.js";
import FeedbackFactory from "../models/Feedback.js";
import ActivityFactory from "../models/ActivityLog.js";
import AnnouncementFactory from "../models/Announcement.js";
import { isMLServiceHealthy } from "../services/mlService.js";
import { getWeatherByCoordinates } from "../services/weatherService.js";
import { logActivity } from "../services/adminActivity.js";

const getAdminModels = async () => {
    const connection = await connectAdminDB();
    return { connection, Feedback: FeedbackFactory(connection), ActivityLog: ActivityFactory(connection), Announcement: AnnouncementFactory(connection) };
};
const safeInt = (v, fallback, max = 100) => Math.min(max, Math.max(1, Number.parseInt(v, 10) || fallback));
const dateRange = (range) => {
    const days = { "7d": 7, "30d": 30, "6m": 183, "12m": 365 }[range];
    return days ? new Date(Date.now() - days * 86400000) : null;
};
const csvCell = (v) => {
    const raw = String(v ?? "");
    const safe = /^[\t\r ]*[=+@\-]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replaceAll('"', '""')}"`;
};
const sendCsv = (res, name, rows, columns) => {
    const body = [columns.map(([, label]) => csvCell(label)).join(","), ...rows.map((row) => columns.map(([key]) => csvCell(row[key])).join(","))].join("\r\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${name}.csv"`);
    return res.send(`\uFEFF${body}`);
};

export async function getAdminOverview(req, res) {
    try {
        const { Feedback, ActivityLog } = await getAdminModels();
        const [totalUsers, activeUsers, wardrobeItems, recommendations, feedbackCounts, recentActivity] = await Promise.all([
            User.countDocuments(), User.countDocuments({ active: { $ne: false } }), Wardrobe.countDocuments(),
            ActivityLog.countDocuments({ type: "Outfit Recommendation Generated" }),
            Feedback.aggregate([{ $match: { archivedAt: null } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
            ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean()
        ]);
        const reports = Object.fromEntries(feedbackCounts.map(({ _id, count }) => [_id, count]));
        return res.json({ stats: { totalUsers, activeUsers, inactiveUsers: totalUsers - activeUsers, wardrobeItems, recommendations, feedbackReports: Object.values(reports).reduce((a,b)=>a+b,0), pendingReports: reports.Pending || 0, resolvedReports: reports.Resolved || 0 }, recentActivity });
    } catch (error) { return res.status(500).json({ message: "Could not load admin overview." }); }
}

export async function getAdminUsers(req, res) {
    try {
        const { search = "", status, startDate, endDate, sort = "newest", page = 1, limit = 20 } = req.query;
        const filter = {};
        if (status === "active") filter.active = { $ne: false };
        if (status === "inactive") filter.active = false;
        if (search.trim()) { const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); filter.$or = [{ name: new RegExp(escaped, "i") }, { email: new RegExp(escaped, "i") }]; }
        if (startDate || endDate) { filter.createdAt = {}; if (startDate && !Number.isNaN(Date.parse(startDate))) filter.createdAt.$gte = new Date(startDate); if (endDate && !Number.isNaN(Date.parse(endDate))) { const end = new Date(endDate); end.setHours(23, 59, 59, 999); filter.createdAt.$lte = end; } }
        const pageNum = safeInt(page, 1, 100000), pageSize = safeInt(limit, 20);
        const [users, total] = await Promise.all([User.find(filter).select("name email active createdAt lastActiveAt").sort({ createdAt: sort === "oldest" ? 1 : -1 }).skip((pageNum - 1) * pageSize).limit(pageSize).lean(), User.countDocuments(filter)]);
        const ids = users.map((u) => u._id);
        const [counts, profiles, recCounts] = await Promise.all([
            Wardrobe.aggregate([{ $match: { userId: { $in: ids } } }, { $group: { _id: "$userId", count: { $sum: 1 } } }]),
            StyleProfile.find({ userId: { $in: ids } }).select("userId preferredStyles favoriteColors").lean(),
            RecommendationFeedback.aggregate([{ $match: { userId: { $in: ids } } }, { $group: { _id: "$userId", count: { $sum: 1 } } }])
        ]);
        const countMap = Object.fromEntries(counts.map((x) => [String(x._id), x.count]));
        const recMap = Object.fromEntries(recCounts.map((x) => [String(x._id), x.count]));
        const profileMap = Object.fromEntries(profiles.map((x) => [String(x.userId), x]));
        return res.json({ users: users.map((u) => ({ id: u._id, name: u.name, email: u.email, active: u.active !== false, createdAt: u.createdAt, lastActiveAt: u.lastActiveAt, wardrobeCount: countMap[String(u._id)] || 0, recommendations: recMap[String(u._id)] || 0, preferredStyles: profileMap[String(u._id)]?.preferredStyles || [], favoriteColors: profileMap[String(u._id)]?.favoriteColors || [] })), pagination: { page: pageNum, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
    } catch { return res.status(500).json({ message: "Could not load users." }); }
}

export async function getAdminUserDetail(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user ID." });
        const user = await User.findById(req.params.id).select("name email active createdAt lastActiveAt").lean();
        if (!user) return res.status(404).json({ message: "User not found." });
        const [styleProfile, wardrobeByCategory, wardrobeByColor, recs, liked, disliked] = await Promise.all([
            StyleProfile.findOne({ userId: user._id }).select("-userId -__v").lean(),
            Wardrobe.aggregate([{ $match: { userId: user._id } }, { $group: { _id: "$category", count: { $sum: 1 } } }]),
            Wardrobe.aggregate([{ $match: { userId: user._id, color: { $ne: "" } } }, { $group: { _id: "$color", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
            RecommendationFeedback.countDocuments({ userId: user._id }), RecommendationFeedback.countDocuments({ userId: user._id, liked: true }), RecommendationFeedback.countDocuments({ userId: user._id, disliked: true })
        ]);
        return res.json({ user, styleProfile, wardrobe: { total: wardrobeByCategory.reduce((n,x)=>n+x.count,0), categories: wardrobeByCategory, colors: wardrobeByColor }, recommendations: { feedbackRecords: recs, liked, disliked, generated: null } });
    } catch { return res.status(500).json({ message: "Could not load user details." }); }
}

export async function updateAdminUser(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user ID." });
        if (typeof req.body?.active !== "boolean") return res.status(400).json({ message: "Provide an active boolean." });
        const user = await User.findByIdAndUpdate(req.params.id, { $set: { active: req.body.active } }, { returnDocument: "after" }).select("name email active");
        if (!user) return res.status(404).json({ message: "User not found." });
        void logActivity({ type: "Admin Action", userId: user._id, userName: user.name, description: `Admin ${req.body.active ? "reactivated" : "deactivated"} a user account.` });
        return res.json({ user });
    } catch { return res.status(500).json({ message: "Could not update user status." }); }
}

export async function deleteAdminUser(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user ID." });
        const user = await User.findById(req.params.id).select("_id name");
        if (!user) return res.status(404).json({ message: "User not found." });
        await Promise.all([Wardrobe.deleteMany({ userId: user._id }), StyleProfile.deleteOne({ userId: user._id }), RecommendationFeedback.deleteMany({ userId: user._id }), User.deleteOne({ _id: user._id })]);
        void logActivity({ type: "Admin Action", userId: user._id, userName: user.name, description: "Admin deleted a user account and associated wardrobe and profile data." });
        return res.json({ message: "User account and associated data deleted." });
    } catch { return res.status(500).json({ message: "Could not delete user." }); }
}

export async function getAdminAnalytics(req, res) {
    try {
        const since = dateRange(req.query.range || "30d"), matchDate = since ? { $gte: since } : { $exists: true };
        const { Feedback, ActivityLog } = await getAdminModels();
        const [registrations, activeByMonth, styleCounts, wardrobeCategories, wardrobeColors, wardrobeTrend, recommendationTrend, recommendationLikes, popularOccasions, confidenceBuckets, correctionGroups, acceptedFeedback] = await Promise.all([
            User.aggregate([{ $match: { createdAt: matchDate } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
            ActivityLog.aggregate([{ $match: { type: "User Login", createdAt: matchDate } }, { $group: { _id: { month: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, userId: "$userId" } } }, { $group: { _id: "$_id.month", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
            StyleProfile.aggregate([{ $match: { updatedAt: matchDate } }, { $unwind: "$preferredStyles" }, { $group: { _id: "$preferredStyles", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
            Wardrobe.aggregate([{ $match: { createdAt: matchDate } }, { $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
            Wardrobe.aggregate([{ $match: { createdAt: matchDate, color: { $nin: ["", null] } } }, { $group: { _id: "$color", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
            Wardrobe.aggregate([{ $match: { createdAt: matchDate } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
            ActivityLog.aggregate([{ $match: { type: "Outfit Recommendation Generated", createdAt: matchDate } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
            RecommendationFeedback.aggregate([{ $match: { updatedAt: matchDate } }, { $group: { _id: null, liked: { $sum: { $cond: ["$liked", 1, 0] } }, disliked: { $sum: { $cond: ["$disliked", 1, 0] } } } }]),
            Wardrobe.aggregate([{ $match: { createdAt: matchDate } }, { $unwind: "$occasion" }, { $group: { _id: "$occasion", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
            Wardrobe.aggregate([{ $match: { createdAt: matchDate, classificationConfidence: { $ne: null } } }, { $bucket: { groupBy: "$classificationConfidence", boundaries: [0,20,40,60,80,101], default: "Other", output: { count: { $sum: 1 } } } }]),
            ActivityLog.aggregate([{ $match: { type: "Clothing Classification Corrected", createdAt: matchDate } }, { $group: { _id: "$metadata.to", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
            Feedback.aggregate([{ $match: { createdAt: matchDate } }, { $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }])
        ]);
        const feedbackStatuses = await Feedback.aggregate([{ $match: { createdAt: matchDate, archivedAt: null } }, { $group: { _id: "$status", count: { $sum: 1 } } }]);
        const feedbackPriorities = await Feedback.aggregate([{ $match: { createdAt: matchDate, archivedAt: null } }, { $group: { _id: "$priority", count: { $sum: 1 } } }]);
        const activityRows = await Feedback.aggregate([{ $match: { createdAt: matchDate } }, { $group: { _id: { $dateToString: { format: "%G-%V", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
        const [activeCount, inactiveCount] = await Promise.all([User.countDocuments({ active: { $ne: false } }), User.countDocuments({ active: false })]);
        const rec = recommendationLikes[0] || { liked: 0, disliked: 0 };
        const classifiedItems = await Wardrobe.countDocuments({ classificationConfidence: { $ne: null }, ...(since ? { createdAt: { $gte: since } } : {}) });
        const satisfactionTrends = await ActivityLog.aggregate([{ $match: { type: { $in: ["Recommendation Liked","Recommendation Disliked"] }, createdAt: matchDate } }, { $group: { _id: { date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, type: "$type" }, count: { $sum: 1 } } }, { $sort: { "_id.date": 1 } }]);
        const problemSubjects = await Feedback.aggregate([{ $match: { createdAt: matchDate } }, { $group: { _id: "$subject", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]);
        return res.json({ range: req.query.range || "30d", users: { registrations: registrations.map(x=>({ date:x._id,count:x.count })), activeByMonth: activeByMonth.map(x=>({ date:x._id,count:x.count })), activeInactive: [{ name:"Active",value:activeCount },{ name:"Inactive",value:inactiveCount }], byStyle: styleCounts.map(x=>({name:x._id,value:x.count})) }, wardrobe: { categories: wardrobeCategories.map(x=>({name:x._id,value:x.count})), colors: wardrobeColors.map(x=>({name:x._id,value:x.count})), trends: wardrobeTrend.map(x=>({date:x._id,count:x.count})) }, recommendations: { trends: recommendationTrend.map(x=>({date:x._id,count:x.count})), satisfaction: [{name:"Liked",value:rec.liked},{name:"Disliked",value:rec.disliked}], satisfactionTrends: satisfactionTrends.map(x=>({date:x._id.date,[x._id.type==="Recommendation Liked"?"Liked":"Disliked"]:x.count})), occasions: popularOccasions.map(x=>({name:x._id,value:x.count})), generatedTracking: "Tracked from this release onward; historical generated recommendations were not persisted." }, feedback: { categories: acceptedFeedback.map(x=>({name:x._id,value:x.count})), problems: problemSubjects.map(x=>({name:x._id,value:x.count})), statuses: feedbackStatuses.map(x=>({name:x._id,value:x.count})), priorities: feedbackPriorities.map(x=>({name:x._id,value:x.count})), weekly: activityRows.map(x=>({date:x._id,count:x.count})) }, ai: { classificationConfidence: confidenceBuckets.map(x=>({name:`${x._id}–${Number(x._id)+20}%`,value:x.count})), classifiedItems, correctedItems: correctionGroups.reduce((n,x)=>n+x.count,0), correctionsByCategory: correctionGroups.map(x=>({name:x._id,value:x.count})), correctionRate: null, verifiedAccuracy: null, note: "Confidence is a model score, not model accuracy. Corrections are counted from explicit garment type edits from this release onward; a reliable correction rate needs tracking each classification result and later review." }, recommendationAcceptance: null });
    } catch (error) { console.error("Admin analytics error:", error.message); return res.status(500).json({ message: "Could not load analytics." }); }
}

export async function getActivityLogs(req, res) {
    try {
        const { ActivityLog } = await getAdminModels();
        const page = safeInt(req.query.page, 1, 100000), limit = safeInt(req.query.limit, 25), filter = {};
        if (req.query.type) filter.type = req.query.type;
        if (req.query.search) { const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); filter.$or = [{ userName: new RegExp(escaped, "i") }, { description: new RegExp(escaped, "i") }]; }
        const [logs, total] = await Promise.all([ActivityLog.find(filter).sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(), ActivityLog.countDocuments(filter)]);
        return res.json({ logs, pagination: { page, limit, total, pages: Math.ceil(total/limit) } });
    } catch { return res.status(500).json({ message: "Could not load activity logs." }); }
}

export async function getSystemHealth(req, res) {
    const statusOf = (ok) => ok ? "Operational" : "Unavailable";
    try {
        const { connection } = await getAdminModels();
        const checks = await Promise.allSettled([isMLServiceHealthy(), getWeatherByCoordinates(23.8103, 90.4125)]);
        return res.json({ checkedAt: new Date().toISOString(), services: [
            { name: "Backend API", status: "Operational" },
            { name: "MongoDB User Database", status: statusOf(mongoose.connection.readyState === 1) },
            { name: "MongoDB Admin Database", status: statusOf(connection.readyState === 1) },
            { name: "Clothing Classification Service", status: statusOf(checks[0].status === "fulfilled" && checks[0].value) },
            { name: "Recommendation Service", status: "Operational", detail: "Recommendation engine is available in the backend." },
            { name: "Weather API Integration", status: statusOf(checks[1].status === "fulfilled"), detail: checks[1].status === "rejected" ? "Live weather request failed." : "Live weather request succeeded." }
        ] });
    } catch { return res.status(503).json({ message: "Could not check all services." }); }
}

export async function exportAdminData(req, res) {
    try {
        const kind = req.params.kind;
        if (kind === "users") {
            const users = await User.find().select("name email active createdAt lastActiveAt").lean();
            return sendCsv(res, "outfitmuse-users", users.map(u=>({ id:u._id,name:u.name,email:u.email,status:u.active===false?"Inactive":"Active",createdAt:u.createdAt,lastActiveAt:u.lastActiveAt })), [["id","User ID"],["name","Name"],["email","Email"],["status","Status"],["createdAt","Registration Date"],["lastActiveAt","Last Active"]]);
        }
        const { Feedback, ActivityLog } = await getAdminModels();
        if (kind === "feedback") { const rows = await Feedback.find().select("reportId userName userEmail category subject priority status createdAt adminResponse").lean(); return sendCsv(res,"outfitmuse-feedback",rows,[["reportId","Report ID"],["userName","User Name"],["userEmail","User Email"],["category","Category"],["subject","Subject"],["priority","Priority"],["status","Status"],["createdAt","Submitted"],["adminResponse","Admin Response"]]); }
        if (kind === "wardrobe") { const rows = await Wardrobe.aggregate([{ $group:{_id:"$category",count:{$sum:1}} }]); return sendCsv(res,"outfitmuse-wardrobe",rows.map(x=>({category:x._id,count:x.count})),[["category","Category"],["count","Items"]]); }
        if (kind === "recommendations") { const rows = await RecommendationFeedback.aggregate([{ $group:{_id:null,liked:{$sum:{$cond:["$liked",1,0]}},disliked:{$sum:{$cond:["$disliked",1,0]}},records:{$sum:1}} }]); return sendCsv(res,"outfitmuse-recommendations",rows.map(x=>({records:x.records,liked:x.liked,disliked:x.disliked})),[["records","Feedback Records"],["liked","Liked"],["disliked","Disliked"]]); }
        if (kind === "activity") { const rows = await ActivityLog.find().sort({createdAt:-1}).lean(); return sendCsv(res,"outfitmuse-activity",rows.map(x=>({type:x.type,userName:x.userName,description:x.description,createdAt:x.createdAt})),[["type","Activity Type"],["userName","User"],["description","Description"],["createdAt","Timestamp"]]); }
        return res.status(400).json({ message: "Unknown export type." });
    } catch { return res.status(500).json({ message: "Could not export data." }); }
}

export async function listAnnouncements(req, res) {
    try { const { Announcement } = await getAdminModels(); return res.json({ announcements: await Announcement.find({ archivedAt: null }).sort({ publishAt: -1 }).lean() }); }
    catch { return res.status(500).json({ message: "Could not load announcements." }); }
}

export async function listPublicAnnouncements(req, res) {
    try { const { Announcement } = await getAdminModels(); return res.json({ announcements: await Announcement.find({ archivedAt: null, publishAt: { $lte: new Date() } }).sort({ publishAt: -1 }).lean() }); }
    catch { return res.status(500).json({ message: "Could not load announcements." }); }
}

export async function saveAnnouncement(req, res) {
    try {
        const { Announcement } = await getAdminModels();
        const { title, description, type = "Notice", publishAt } = req.body || {};
        if (typeof title !== "string" || !title.trim() || title.length > 140 || typeof description !== "string" || !description.trim() || description.length > 3000 || !["Update","Maintenance","Event","Notice"].includes(type) || (publishAt && Number.isNaN(Date.parse(publishAt)))) return res.status(400).json({ message: "Provide a valid title, description, type and publication date." });
        const data = { title: title.trim(), description: description.trim(), type, publishAt: publishAt ? new Date(publishAt) : new Date() };
        const item = req.params.id ? await Announcement.findByIdAndUpdate(req.params.id, { $set: data }, { returnDocument: "after", runValidators: true }) : await Announcement.create(data);
        if (!item) return res.status(404).json({ message: "Announcement not found." });
        return res.json({ announcement: item });
    } catch { return res.status(500).json({ message: "Could not save announcement." }); }
}

export async function removeAnnouncement(req, res) {
    try { const { Announcement } = await getAdminModels(); const item = await Announcement.findByIdAndUpdate(req.params.id, { $set: { archivedAt: new Date() } }, { returnDocument: "after" }); if (!item) return res.status(404).json({ message: "Announcement not found." }); return res.json({ message: "Announcement archived." }); }
    catch { return res.status(500).json({ message: "Could not archive announcement." }); }
}
