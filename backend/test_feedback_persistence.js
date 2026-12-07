import assert from "node:assert/strict";
import crypto from "node:crypto";
import dotenv from "dotenv";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User from "./models/user.js";
import FeedbackFactory from "./models/Feedback.js";
import connectAdminDB from "./config/adminDB.js";
import { submitFeedback, listMyFeedback, listFeedback, updateFeedback, feedbackSummary } from "./controllers/feedbackController.js";
import { getAdminAnalytics, getAdminOverview, getAdminUsers } from "./controllers/adminController.js";
import adminAuthMiddleware from "./middleware/adminAuthMiddleware.js";

dotenv.config();
const secret = process.env.JWT_SECRET;
assert.ok(secret, "JWT_SECRET must be configured for this integration check.");
const response = () => ({ statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } });
const email = `feedback-check-${crypto.randomBytes(5).toString("hex")}@example.invalid`;
let user;
let Feedback;
let reportId;
let adminConnection;

try {
    await mongoose.connect(process.env.MONGO_URI);
    adminConnection = await connectAdminDB();
    assert.equal(adminConnection.name, "outfitmuse_admin", "Feedback must use the existing Admin Database.");
    Feedback = FeedbackFactory(adminConnection);
    assert.equal(Feedback.collection.collectionName, "feedbacks");
    user = await User.create({ name: "Feedback Persistence Check", email, password: "test-only-password-hash" });

    const submitRes = response();
    await submitFeedback({ user: { id: String(user._id) }, body: { category: "Bug Report", subject: "Persistence verification", description: "Temporary integration report to verify admin database storage." } }, submitRes);
    assert.equal(submitRes.statusCode, 201, submitRes.body?.message);
    reportId = submitRes.body.report.reportId;

    const persisted = await adminConnection.db.collection("feedbacks").findOne({ reportId });
    assert.ok(persisted, "Submitted report must be present in outfitmuse_admin.feedbacks.");
    assert.equal(String(persisted.userId), String(user._id));

    const invalidUpload = response();
    await submitFeedback({ user: { id: String(user._id) }, body: { category: "Bug Report", subject: "Invalid image check", description: "This upload should fail because the bytes are not an image." }, file: { mimetype: "image/png", buffer: Buffer.from("not an image") } }, invalidUpload);
    assert.equal(invalidUpload.statusCode, 400);

    const userReports = response();
    await listMyFeedback({ user: { id: String(user._id) } }, userReports);
    assert.ok(userReports.body.reports.some((report) => report.reportId === reportId));
    assert.equal(Object.hasOwn(userReports.body.reports.find((report) => report.reportId === reportId), "adminNotes"), false);

    const otherUserReports = response();
    await listMyFeedback({ user: { id: new mongoose.Types.ObjectId().toString() } }, otherUserReports);
    assert.ok(!otherUserReports.body.reports.some((report) => report.reportId === reportId), "A different user must not see this report.");

    const adminUpdate = response();
    await updateFeedback({ params: { reportId }, body: { status: "In Review", priority: "High", adminResponse: "We are reviewing this report.", adminNotes: "Private verification note." } }, adminUpdate);
    assert.equal(adminUpdate.statusCode, 200);
    const afterUpdate = await Feedback.findOne({ reportId }).lean();
    assert.equal(afterUpdate.status, "In Review");
    assert.equal(afterUpdate.priority, "High");
    assert.equal(afterUpdate.adminNotes, "Private verification note.");

    const updatedUserReports = response();
    await listMyFeedback({ user: { id: String(user._id) } }, updatedUserReports);
    const userFacingUpdate = updatedUserReports.body.reports.find((report) => report.reportId === reportId);
    assert.equal(userFacingUpdate.status, "In Review");
    assert.equal(userFacingUpdate.adminResponse, "We are reviewing this report.");
    assert.equal(Object.hasOwn(userFacingUpdate, "adminNotes"), false);

    const adminList = response();
    await listFeedback({ query: { search: reportId, archived: "false" } }, adminList);
    assert.equal(adminList.body.reports[0]?.reportId, reportId);
    assert.equal(adminList.body.reports[0]?.adminNotes, "Private verification note.");

    const summary = response();
    await feedbackSummary({}, summary);
    assert.ok(summary.body.total >= 1);
    const analytics = response();
    await getAdminAnalytics({ query: { range: "7d" } }, analytics);
    assert.equal(analytics.statusCode, 200);
    assert.ok(Array.isArray(analytics.body.feedback.categories));
    const overview = response();
    await getAdminOverview({}, overview);
    assert.ok(Number.isInteger(overview.body.stats.totalUsers));
    const userDirectory = response();
    await getAdminUsers({ query: { search: email, page: "1", limit: "20" } }, userDirectory);
    assert.equal(String(userDirectory.body.users[0]?.id), String(user._id));
    assert.equal(userDirectory.body.users[0]?.email, email);

    const denied = response();
    const next = () => assert.fail("User-role JWT must not pass admin authorization.");
    adminAuthMiddleware({ headers: { authorization: `Bearer ${jwt.sign({ id: user._id, role: "user" }, secret)}` } }, denied, next);
    assert.equal(denied.statusCode, 403);

    console.log(JSON.stringify({ passed: true, database: adminConnection.name, collection: Feedback.collection.collectionName, persistenceVerified: true, userIsolationVerified: true, adminNotesHiddenFromUser: true, adminRoleEnforced: true }));
} finally {
    if (reportId && Feedback) await Feedback.deleteOne({ reportId });
    if (user) {
        if (adminConnection) {
            for (let attempt=0; attempt<20; attempt++) {
                const exists = await adminConnection.db.collection("activitylogs").findOne({ userId: String(user._id) });
                if (exists) break;
                await new Promise((resolve) => setTimeout(resolve, 50));
            }
            await adminConnection.db.collection("activitylogs").deleteMany({ userId: String(user._id) });
        }
        await User.deleteOne({ _id: user._id });
    }
    if (adminConnection) await adminConnection.close();
    await mongoose.disconnect();
}
