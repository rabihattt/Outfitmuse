import connectAdminDB from "../config/adminDB.js";
import getActivityLogModel from "../models/ActivityLog.js";
import User from "../models/user.js";

export async function logActivity({ type, userId = "", userName = "", description, metadata = {} }) {
    try {
        if (!userName && userId) userName = (await User.findById(userId).select("name").lean())?.name || "";
        const connection = await connectAdminDB();
        const ActivityLog = getActivityLogModel(connection);
        await ActivityLog.create({ type, userId: String(userId || ""), userName, description, metadata });
    } catch (error) {
        console.error("Activity log write failed:", error.message);
    }
}
