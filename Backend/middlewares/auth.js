const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

exports.auth = async (req, res, next) => {
    try {
        // 1. Extract token
        let token = req.cookies?.token;

        if (!token) {
            const authHeader = req.headers.authorization;

            if (authHeader?.startsWith("Bearer ")) {
                token = authHeader.slice(7).trim();
            }
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token missing"
            });
        }

        // 2. Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // 3. Validate payload
        if (!decoded.userId ||
            !mongoose.isValidObjectId(decoded.userId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid token payload"
            });
        }

        // 4. Fetch current user from database
        const user = await User.findById(decoded.userId);

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "User not found or inactive"
            });
        }

        // 5. Attach user information to request
        req.user = {
            id: user._id.toString(),
            role: user.role,
            assignedWarehouses: user.assignedWarehouses
        };

        // 6. Continue to next middleware
        next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        console.error("Authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        });
    }
};