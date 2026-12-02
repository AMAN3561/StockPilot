const mongoose = require("mongoose");

const salesOrderSchema = new mongoose.Schema(
    {
        salesOrderedNumber:{
            type: String,
            unique: true,
            trim: true,
            required: true,
        },
        customerId:{
            type:mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true,
        },
        warehouseId:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Warehouse",
            required: true,
        },
        items:{
            type:[
                {
                    productId:{
                        type:mongoose.Schema.Types.ObjectId,
                        ref:"Product",
                        required: true,
                    },
                    orderedQuantity:{
                        type:Number,
                        min: 1,
                        required: true,
                        validate:{
                            validator: Number.isInteger,
                            message: "Ordered Quantity must be an interger",
                        }, 
                    },
                },
            ],
            validate:{
                validator: function(value){
                    return value.length > 0;
                },
                message: "salesOrder must contain at least one item",
            },
        },
        status:{
            type: String,
            required: true, 
            enum:["CANCELLED", "DRAFT", "FINALIZED", "DISPATCHED"],
            default: "DRAFT",

        },
        createdBy:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required: true,

        }
    },
    {
        timestamps: true,
    }
);


module.exports = mongoose.model("SalesOrder", salesOrderSchema);