
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from request header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify JWT Token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Allow only regular users
        if (decoded.role !== "user") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        // Store authenticated user information
        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        const user = await User.findById(decoded.id).select("active").lean();
        if (!user) return res.status(401).json({ message: "User account not found" });
        if (user.active === false) return res.status(403).json({ message: "This account has been deactivated" });

        next();

    } catch (error) {
        if (error?.name === "MongoServerSelectionError") return res.status(503).json({ message: "Authentication service temporarily unavailable" });
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

export default authMiddleware;
