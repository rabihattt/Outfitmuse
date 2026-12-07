import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
    reportId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, trim: true, lowercase: true },
    category: { type: String, required: true, enum: ["Bug Report", "Feature Request", "Recommendation Issue", "AI Clothing Classification Issue", "Weather-Related Issue", "UI/UX Issue", "General Feedback"] },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    attachmentUrl: { type: String, default: "" },
    attachmentPublicId: { type: String, default: "" },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    status: { type: String, enum: ["Pending", "In Review", "Resolved", "Closed"], default: "Pending", index: true },
    adminResponse: { type: String, default: "", maxlength: 5000 },
    adminNotes: { type: String, default: "", maxlength: 5000 },
    archivedAt: { type: Date, default: null }
}, { timestamps: true, collection: "feedbacks" });

feedbackSchema.index({ userId:  1, createdAt: -1 });
feedbackSchema.index({ status: 1, priority: 1, createdAt: -1 });

export default (connection) => connection.models.Feedback || connection.model("Feedback", feedbackSchema);
