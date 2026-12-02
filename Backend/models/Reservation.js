const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
    salesOrderId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "SalesOrder",
        required: true,
    },
    productId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        required: true,
    },
    warehouseId:{
        type:mongoose.Schema.Types.ObjectId,
        ref: "Warehouse",
        required: true,
    },
    quantity:{
        type: Number,
        required: true,
        min: 1,
        validate:{
            validator: Number.isInteger,
            message: "Quantity must be an Integer",
        },
    },
    status:{
        type:String,
        enum:["ACTIVE", "COMPLETED", "CANCELLED", "EXPIRED"],
        default: "ACTIVE",
        required: true,
    },
    expiresAt:{
        type:Date,
        required: true,
        default: ()=> new Date(Date.now() + 10*60*1000),
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required: true,
    },
},
{
    timestamps: true,
}
);

module.exports = mongoose.model("Reservation", reservationSchema);