const mongoose = require("mongoose");

exports.connect = async () => {
    try {
        const connection = await mongoose.connect(
            process.env.MONGODB_URL
        );

        console.log(
            "Connected database:",
            connection.connection.name
        );

        console.log("DB is connected successfully");

    } catch (error) {
        console.error("DB connection failed:", error);
        process.exit(1);
    }
};