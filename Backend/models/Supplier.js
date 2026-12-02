const mongoose = require("mongoose");


const supplierSchmea = new mongoose.Schema(
    {
        supplierCode:{
            type: String,
            unique: true,
            required: true,
            trim: true,
            uppercase: true,
        },
        companyName:{
            type: String,
            required: true,
            trim: true,
        },
        contactPerson:{
            type: String,
            trim: true,
        },
        email:{
            type: String, 
            required: true,
            lowercase: true,
            trim: true,
        },
        phone:{
            type:String,
            trim: true,
            required: true,
        },
        addresses:[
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
                    trim: true,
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
        timestamps:true
       },
    
);

module.exports = mongoose.model("Supplier", supplierSchmea);