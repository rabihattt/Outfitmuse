import jwt from "jsonwebtoken";

export default function adminAuthMiddleware(req, res, next) {
    try {
        const header = req.headers.authorization;
        if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "Admin authentication required" });
        const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        if (decoded.role !== "admin") return res.status(403).json({ message: "Admin access required" });
        req.admin = { id: decoded.id, role: decoded.role };
        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
