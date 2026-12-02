const mongoose = require("mongoose");

const stockScema = new mongoose.Schema(
    {
        productId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Product",
            required: true,
        },
        warehouseId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Warehouse",
            required: true,
        },
        movementType:{
            type:String,
            enum:
                [ 
                    "RECEIPT",
                    "RESERVATION",
                    "RELEASE",
                    "DISPATCH",
                    "ADJUSTMENT"
                ],
            required: true,
        },
        quantity:{
            type:Number,
            min: 1,
            required: true,
            validate:{
                validator: Number.isInteger,
                message: "Quantity must be an integer",
            }, 
        },
        onHandDelta:{
            type:Number,
            required: true,
            validate:{
                validator: Number.isInteger,
            },
        },
        reservationDelta:{
            type: Number,
            required: true,
            validate:{
                validator: Number.isInteger,
                message: "Reserved Data must be an Integer",
            },
        },
        referenceType: {
            type: String,
            enum: [
                "PurchaseOrder",
                "SalesOrder",
                "Reservation",
                "MANUAL"
            ],
            required: true,
        },
        referenceId: {
            type: mongoose.Schema.Types.ObjectId,
            required: function() {
                return this.referenceType !== "MANUAL";
            }
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        reason: {
            type: String,
            trim: true,
            maxlength: 500,
            required: function() {
                return this.movementType === "ADJUSTMENT";
            }
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("StockMovement", stockScema);