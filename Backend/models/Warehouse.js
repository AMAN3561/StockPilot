const mongoose = require("mongoose");


const warehouseSchema = mongoose.Schema(
    {
        name:{
            type: String, 
            required: true,
            trim: true,
        },
        code:{
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
        },
        location:{
            address:{
                type: String,
                required: true,
                trim: true,
            },
            city:{
                type: String,
                required: true,
                trim: true,
            },
            state:{
                type: String, 
                required: true,
                trim: true,
            },
            country:{
                type: String,
                required: true,
                trim: true,
            },
            pincode:{
                type: String, 
                required: true,
                match: [/^[1-9][0-9]{5}$/, "Invalid Indian PIN code"],
            },
        },
        status:{
            type: String, 
            enum:["ACTIVE", "PAUSED", "DEACTIVATED"],
            default: "ACTIVE"
        },
    },
    {
        timestamps: true
    },
);

module.exports = mongoose.model("Warehouse", warehouseSchema);