const express = require("express");
const app = express();

const authRoutes = require("./routes/authRoutes");
const WareHouseRoutes = require("./routes/WareHouseRoutes")
const database = require("./config/database");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv")

dotenv.config();
const PORT = process.env.PORT || 4000;


app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/warehouses", WareHouseRoutes);


app.get("/", (req, res)=>{
    return res.json({
        success: true,
        message:"Your server is up and running",
    });
});

const startServer = async () => {
    await database.connect();

    app.listen(PORT, () => {
        console.log(`App is running on Port ${PORT}`);
    });
};

startServer();
