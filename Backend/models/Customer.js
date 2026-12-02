const mongoose = require("mongoose");

const customerSchema = mongoose.Schema(
    {
        companyName:{
            type: String,
            required: true,
            trim: true,
        },
        customerCode:{
            type: String, 
            unique: true,
            required: true,
            trim: true,
            uppercase: true,
        },
        contactPerson:{
            type: String,
            trim: true,
        },
        email:{
            type: String,
            trim: true,
            lowercase: true,
        },
        phone:{
            type: String,
            trim: true,
        },
        billingAddress:{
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
        shippingAddress:[
            {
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
        ],
        isActive:{
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    },
);
module.exports = mongoose.model("Customer", customerSchema);