const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
        },
        email:{
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        passwordHash:{
            type: String,
            required: true,
            select: false,
        },
        role:{
            type: String,
            enum: ["Admin", "Warehouse_Manager", "Sales_Agent", "Inventory_Staff", "Procurement_Officer", "Auditor"],
            required: true,
        },
        assignedWarehouses:[
            {
               type: mongoose.Schema.Types.ObjectId,
               ref: "Warehouse"
            },
        ],
        isActive:{
            type: Boolean,
            default: true,
        },
    },
    {timestamps: true}
);

module.exports = mongoose.model("User", userSchema);