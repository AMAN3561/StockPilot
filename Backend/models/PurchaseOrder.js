const mongoose = require("mongoose");


const purchaseorderSchema = new mongoose.Schema(
    {
        purchaseOrderNumber:{
                            type: String,
                            unique: true,
                            trim: true,
                            required: true,
                            },
        supplierId:{
                    type: mongoose.Schema.Types.ObjectId,
                    required: true,
                    ref: "Supplier",
                },
        warehouseId:{
                    type:mongoose.Schema.Types.ObjectId,
                    ref:"Warehouse",
                    required: true,
                    },
        items:[
                    {
                        productId:{
                        type: mongoose.Schema.Types.ObjectId,
                        ref:"Product",
                        required: true,
                        },
                        orderedQuantity:{
                            type: Number,
                            required: true,
                            min: 1,
                            validate:[
                                {
                                validator: Number.isInteger,
                                message: "Ordered Quantity must be an interger",
                                },
                                {
                                    validator: function(value){
                                        return this.orderedQuantity >= this.receivedQuantity;
                                    },
                                },
                            ],
                        },
                        receivedQuantity:{
                            type: Number,
                            required: true,
                            default: 0,
                            min: 0,
                            validate:[
                                {
                                    validator: Number.isInteger,
                                    message: "Recieved quantity must be an integer",
                                },
                                {
                                    validator: function(value){
                                        return this.receivedQuantity >= 0 && this.receivedQuantity<=this.orderedQuantity
                                    },
                                    message: "Received quantity cannot exceed ordered quantity",
                                },   
                            ],
                        }
                    }
            ],
        status:{
            type: String,
            enum:[
                    "DRAFT",
                    "ORDERED",
                    "PARTIALLY_RECEIVED",
                    "RECEIVED",
                    "CANCELLED"
                ],
                default: "DRAFT",
            required:true,
            trim: true,
        },
        createdBy:{
            type:mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },     
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model("PurchaseOrder", purchaseorderSchema);

