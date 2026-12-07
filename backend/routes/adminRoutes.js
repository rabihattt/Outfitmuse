
import express from "express";
import { loginAdmin } from "../controllers/adminAuthController.js";
import adminAuthMiddleware from "../middleware/adminAuthMiddleware.js";
import { archiveFeedback, feedbackSummary, listFeedback, updateFeedback } from "../controllers/feedbackController.js";
import { getAdminOverview, getAdminUsers, getAdminUserDetail, updateAdminUser, deleteAdminUser, getAdminAnalytics, getActivityLogs, getSystemHealth, exportAdminData, listAnnouncements, saveAnnouncement, removeAnnouncement } from "../controllers/adminController.js";

const router = express.Router();

// Admin Login Route
router.post("/login", loginAdmin);
router.use(adminAuthMiddleware);
router.get("/overview", getAdminOverview);
router.get("/users", getAdminUsers);
router.get("/users/:id", getAdminUserDetail);
router.patch("/users/:id", updateAdminUser);
router.delete("/users/:id", deleteAdminUser);
router.get("/feedback/summary", feedbackSummary);
router.get("/feedback", listFeedback);
router.patch("/feedback/:reportId", updateFeedback);
router.post("/feedback/:reportId/archive", archiveFeedback);
router.get("/analytics", getAdminAnalytics);
router.get("/activity", getActivityLogs);
router.get("/health", getSystemHealth);
router.get("/export/:kind", exportAdminData);
router.get("/announcements", listAnnouncements);
router.post("/announcements", saveAnnouncement);
router.patch("/announcements/:id", saveAnnouncement);
router.delete("/announcements/:id", removeAnnouncement);

export default router;
