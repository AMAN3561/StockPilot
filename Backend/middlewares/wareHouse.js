const mongoose = require("mongoose");
exports.authorizeWarehouse = (req, res, next)=>{
    try{
        if(!req.user){
            return res.status(401).json({
                success: false,
                message: "User id does not exits"
            });
        }
        const warehouseId = req.params.warehouseId;

        if(!mongoose.isObjectIdOrHexString(warehouseId)){
            return res.status(400).json({
                success: false,
                message: "Invalid warehouse Id"
            });
        }
        if(req.user.role === "Admin"){
            return next();
        }

        const assignedWarehouses = req.user.assignedWarehouses;

        if(!Array.isArray(assignedWarehouses)){
            return res.status(403).json({
                success: false,
                message:"No warehouse access assigned"
            });
        }

        const hasAccess = assignedWarehouses.some((id)=>{
            // assignedWarehouses = ["111", "222"];
            // warehouseId = "222";
            // .some() execution:
            // - First: "111" === "222" → false
            // - Second: "222" === "222" → true

            return id.toString().toLowerCase() === warehouseId.toLowerCase();
        });

        if(!hasAccess){
            return res.status(403).json({
                success: false,
                message: "Access is denied for this warehouse"
            });
        }
        return next();
    }
    catch(err){
        return res.status(500).json({
            success: false,
            message: "Internal server error in Warehouse"
        });
    }
};