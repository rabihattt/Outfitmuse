import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema({
    type: { type: String, required: true, index: true },
    userId: { type: String, default: "", index: true },
    userName: { type: String, default: "" },
    description: { type: String, required: true, maxlength: 500 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true, collection: "activitylogs" });

activityLogSchema.index({ createdAt: -1 });
export default (connection) => connection.models.ActivityLog || connection.model("ActivityLog", activityLogSchema);
