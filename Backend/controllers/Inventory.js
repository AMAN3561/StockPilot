const mongoose = require("mongoose");
const Inventory = require("../models/InventoryBalance");
const Warehouse = require("../models/Warehouse");
const Product = require("../models/Products");


exports.getWarehouseInventory = async(req, res) => {
    try{
        const {warehouseId} = req.params;
        
        // 1. Validate warehouseId
        if(!warehouseId || !mongoose.Types.ObjectId.isValid(warehouseId)){
            return res.status(400).json({
                success: false,
                message: "Invalid WarehouseId"
            });
        }
        // 2. Check warehouse exists
        const warehouseExists = await Warehouse.exists({_id: warehouseId});
        if(!warehouseExists){
            return res.status(404).json({
                success: false,
                message: "Warehouse not found"
            });
        }
        // 3. Parse page & limit
        const rawPage = req.query.page;
        const page = Number(rawPage);


        const rawlimit = req.query.limit;
        const limit = Number(rawlimit);
        
        const isPageValid = Number.isInteger(page) && page > 0;
        const islimitValid = Number.isInteger(limit) && limit > 0 && limit <= 100;

        if(!isPageValid || !islimitValid){
            return res.status(400).json({
                success: false,
                message: "Page must be +ve and limit must be an integer from 1 to 100"
            });
        }

        const skip = (page -1)* limit;

        const inventory = await Inventory.find({warehouseId:warehouseId})
                                                                        .sort({_id:1})
                                                                        .skip(skip)
                                                                        .limit(limit)
                                                                        .populate("productId", "name sku unit");
        // 4. Query Inventory + populate product + compute availableStock
        const inventoryWithAvailableStock = inventory.map((item) => ({
            ...item.toObject(),
            availableStock: item.onHand - item.reserved,
        }));
        // 5. Return 200 response
        return res.status(200).json({
            success: true,
            page,
            limit,
            inventory: inventoryWithAvailableStock,
        });
    }
    catch(error){
        console.error("getWarehouseInventory failed", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch Inventory"
        });
    }
}

exports.getWarehouseProductInventory = async (req, res)=>{
    try{
        const {warehouseId, productId} = req.params;
        if(!warehouseId || !mongoose.Types.ObjectId.isValid(warehouseId)){
            return res.status(400).json({
                success: false,
                message: "Invalid warehouseId"
            });
        }
        if(!productId || !mongoose.Types.ObjectId.isValid(productId)){
            return res.status(400).json({
                success: false,
                message: "Invalid productId"
            });
        }

        const inventoryItem = await Inventory.findOne({productId, warehouseId})
                                                                            .populate("productId", "name sku unit");
        if(inventoryItem === null){
            return res.status(404).json({
                success: false,
                message: "Inventory record not found for this product in this warehouse"
            });
        }
        const availableStock = inventoryItem.onHand - inventoryItem.reserved;
        
        return res.status(200).json({
            success: true,
            inventory: {
                ...inventoryItem.toObject(),
                availableStock,
            },
        });
    }
    catch(error){
        console.error("getWarehouseProductInventory failed", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch product inventory"
        });
    }
}