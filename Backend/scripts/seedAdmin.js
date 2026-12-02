require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const User = require("../models/User");
const database = require("../config/database");

const seedAdmin = async () => {
    try {
        // 1. Get Admin details from .env
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin credentials are missing in .env");
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error("Admin password must be at least 12 characters");
        }

        // 2. Connect to MongoDB
        await database.connect();

        // 3. Check if an Admin already exists
        const existingAdmin = await User.exists({
            role: "Admin",
        });

        if (existingAdmin) {
            console.log("Admin already exists. Skipping seeding.");
            return;
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        // 5. Create first Admin
        const admin = await User.create({
            name: ADMIN_NAME.trim(),
            email: ADMIN_EMAIL.trim().toLowerCase(),
            passwordHash: hashedPassword,
            role: "Admin",
            assignedWarehouses: [],
            isActive: true,
        });

        console.log("Admin created successfully!");
        console.log("Admin email:", admin.email);

    } catch (error) {
        console.error("Admin seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        // 6. Close database connection
        await mongoose.disconnect();
    }
};

seedAdmin();