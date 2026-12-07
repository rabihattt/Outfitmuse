import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    type: { type: String, enum: ["Update", "Maintenance", "Event", "Notice"], default: "Notice" },
    publishAt: { type: Date, required: true, default: Date.now },
    archivedAt: { type: Date, default: null }
}, { timestamps: true, collection: "announcements" });

export default (connection) => connection.models.Announcement || connection.model("Announcement", announcementSchema);
