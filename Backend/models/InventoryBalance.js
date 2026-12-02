const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
    {
        productId:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        warehouseId:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Warehouse",
            required: true,
        },
        onHand:
        {
            type: Number,
            min: 0,
            default: 0,
            validate:{
                validator: Number.isInteger,
                message: "stock quantity must be an interger",
            },
        },
        reserved:{
            type: Number,
            min: 0,
            default: 0,
            validate: {
                validator: Number.isInteger,
                message: "Reserved quantity must be an integer"
            },
        },
    },
    {timestamps: true},
);
inventorySchema.index(
    { productId: 1, warehouseId: 1 },
    { unique: true }
);

module.exports = mongoose.model("Inventory", inventorySchema);