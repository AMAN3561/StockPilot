const mongoose = require("mongoose")


const productSchema = mongoose.Schema(
    {
        sku:{ // code for product.
            type: String, 
            unique: true,
            required: true,
            trim: true,
            uppercase: true,
        },
        name:{
            type: String,
            required: true,
            trim: true,
        },
        unit:{
            type: String, 
            required: true,
            enum: ["piece", "kg", "litre", "box", "metre"],
            trim: true,
        },
        isActive:{
            type: Boolean,
            default: true,
        },
        reorderThreshold:{
            type: Number,
            required: true,
            min: 0,
            default: 10,
            validate:{
                validator: Number.isInteger,
                message: "Threshold must be an interger"
            },
        },

    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);