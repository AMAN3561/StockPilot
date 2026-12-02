const Warehouse = require("../models/Warehouse");
const user = require("../models/User");
const { default: mongoose } = require("mongoose");

function isValidExpectedVersion(version) {
    return Number.isInteger(version) && version >= 0;
}

exports.CreateWareHouse = async (req, res)=>{
    try{
        const {name, code, location} = req.body;
        const allowedCreateFields = ["name", "code", "location"];

        const hasInvalidField = Object.keys(req.body).some(
            field => !allowedCreateFields.includes(field)
        );

        if (hasInvalidField) {
            return res.status(400).json({
                success: false,
                message: "Invalid field provided for warehouse creation"
            });
        }
        if( (typeof name !== "string" || !name.trim()) 
            ||(typeof code !== "string" || !code.trim())){
            return res.status(400).json({
                success: false,
                message:"All fields are required for wareHouse creation"
            });
        }
        if( !location 
            || typeof location !== "object" 
            || Array.isArray(location)){
            return res.status(400).json({
                success: false,
                message: "Valid Loaction object is required"
            });
        }
        const {address, city, state, country, pincode} = location;
        const allowedLocationFields = [
            "address",
            "city",
            "state",
            "country",
            "pincode"
        ];
        const hasInvalidLocationField = Object.keys(location).some(
            field => !allowedLocationFields.includes(field)
        );

        if (hasInvalidLocationField) {
            return res.status(400).json({
                success: false,
                message: "Invalid location field provided"
            });
        }
        if(
            (typeof address !== "string" || !address.trim()) 
            || (typeof city !== "string" || !city.trim()) 
            || (typeof state!== "string" || !state.trim())
            || (typeof country !== "string" || !country.trim()) 
            || (typeof pincode !== "string" || !pincode.trim())){
            return res.status(400).json({
                success: false,
                message: "Locations fields required"
            });
        }
        const normalizedCode = code.trim().toUpperCase();
        const existingWarehouse = await Warehouse.exists({
            code:normalizedCode
        });
        if(existingWarehouse){
            return res.status(409).json({
                success: false,
                message: "WareHouse with this code already exists"
            });
        }
        const newWareHouse = await Warehouse.create({
            name: name.trim(),
            code: normalizedCode,
            location: {
                address: address.trim(),
                city: city.trim(),
                state: state.trim(),
                country: country.trim(),
                pincode: pincode.trim()
            }
        });
        return res.status(201).json({
            success: true,
            message: "WareHouse Created successfully",
            warehouse:newWareHouse,
        });
    }
    catch(err){
        console.error("Create WareHouse error", err);
        if(err.name === "ValidationError"){
            return res.status(400).json({
                success: false,
                message: "Validation Error"
            });
        }
        if(err.code === 11000){
            return res.status(409).json({
                success:false,
                message:"WareHouse code already exists"
            });
        }
        return res.status(500).json({
            success:false,
            message: "Internal server error while creating WareHouse"
        });
    }
}
exports.getWareHouse = async (req, res)=>{
    try{
        const {warehouseId} = req.params;

        if(!mongoose.isObjectIdOrHexString(warehouseId)){
            return res.status(400).json({
                success: false,
                message: "Invalid WarehouseId"
            });
        }
        const wareHouse = await Warehouse.findById(warehouseId);
        if(!wareHouse){
            return res.status(404).json({
                success: false,
                message: "WareHouse does not exists."
            });
        }
        return res.status(200).json({
            success: true,
            message: "Warehouse retrieved successfully",
            warehouse:wareHouse
        });
    }
    catch(error){
        console.error("Get wareHouse Error", error);
        return res.status(500).json({
            success: false,
            message:"Internal server error while fetching warehouse"
        });
    }
}

exports.getAllwarehouse = async (req, res)=>{
    try{
        const wareHouses = req.user;
        if(!wareHouses){
            return res.status(401).json({
                success: false,
                message:"Authentication required."
            });
        }
        let getWarehouses;
        if(req.user.role === "Admin"){
            getWarehouses = await Warehouse.find({});
        }
        else{
            getWarehouses = await Warehouse.find({
                _id:{
                    $in:req.user.assignedWarehouses
                }
            });
        }
        return res.status(200).json({
            success: true,
            message: "All assigned Warehouses.",
            warehouses:getWarehouses,
        });
    }
    catch(error){
        console.error("Get warehouse error", error);
        return res.status(500).json({
            success: false,
            message:"Internal server error while getting allwarehouses."
        });
    }
}

exports.UpdateWareHouse = async (req, res)=>{
    try{
        const {name, location, expectedVersion} = req.body;
        if(name === undefined && location === undefined){
            return res.status(400).json({
                success: false,
                message: "At least one field is required for update."
            });
        }
        if(name !== undefined && (typeof name !== "string" || !name.trim())){
            return res.status(400).json({
                success: false,
                message: "Invalid warehouse name."
            });
        }
        if(!Number.isInteger(expectedVersion) || expectedVersion < 0){
            return res.status(400).json({
                success: false,
                message: "Invalid or missing expectedVersion"
            });
        }
        const allowedUpdateFields = ["name","location","expectedVersion"];
        const hasInvalidField = Object.keys(req.body).some(field=>
                                                                !allowedUpdateFields.includes(field)
            );
            if(hasInvalidField){
                return res.status(400).json({
                    success: false,
                    message: "Invalid Field for updating fields"
                });
            }
        
        const updatedData = {};
        if(name !== undefined){
            updatedData.name = name.trim();
        }
        const allowedFields = ["address", "city", "country", "pincode", "state"];
        if(location !== undefined && (location === null || typeof location !== "object" || Array.isArray(location))){
            return res.status(400).json({
                success: false,
                message:"Invalid Location"
            });
        }
        if(location !== undefined){
            const hasInvalidLocationField = Object.keys(location).some(field=>
                                                                        !allowedFields.includes(field)
                                                                        );
            
            if(hasInvalidLocationField){
                return res.status(400).json({
                    success: false,
                    message: "Invalid location field"
                });
            }
        }
        if(location !== undefined){        
            for(const field of allowedFields){
                if(location[field] !== undefined){
                    if(typeof location[field] !== "string" || !location[field].trim()){
                        return res.status(400).json({
                            success: false,
                            message: `Invalid ${field}`,
                        });
                    }
                    updatedData[`location.${field}`] = location[field].trim();
                }
            }
        }
        const {warehouseId} = req.params;
        if(!mongoose.isObjectIdOrHexString(warehouseId)){
            return res.status(400).json({
                success: false,
                message:"Invalid warehouseID"
            });
        }
        if(Object.keys(updatedData).length === 0){
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }
        const updatedWarehouse = await Warehouse.findOneAndUpdate(          
                                                                {_id:warehouseId,
                                                                __v: expectedVersion},
                                                                {
                                                                    $set:updatedData,
                                                                    $inc:{__v: 1}
                                                                },
                                                                {new: true, runValidators: true});
        if(!updatedWarehouse){
            const warehouseExists = await Warehouse.exists({_id: warehouseId});

            if(!warehouseExists){
                return res.status(404).json({
                    success: false,
                    message:"Warehouse not found"
                });
            }
            return res.status(409).json({
                success: false,
                message: "Warehouse was modified by another admin, Please fetch the latest data."
            });
        }
        return res.status(200).json({
            success:true,
            message: "Warehouse Updated successfully",
            warehouse:updatedWarehouse
        });
    }
    catch(error){
        if(error.name === "ValidationError"){
            return res.status(400).json({
                success: false,
                message: "Validation error"
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error while updating warehouses."
        });
    }
}

exports.DeactivateWareHouse = async (req, res)=>{
    try{
        const {warehouseId} = req.params;
        if(!mongoose.isObjectIdOrHexString(warehouseId)){
            return res.status(400).json({
                success: false,
                message: "Invalid WarehouseId"
            });
        }

        const warehouse = await Warehouse.findById(warehouseId);
        if(!warehouse && !mongoose.Types.ObjectId.isValid(warehouseId)){
            return res.status(404).json({
                success: false,
                message: "WareHouse does not exists"
            });
        }
        const {expectedVersion} = req.body;
        if(!isValidExpectedVersion(expectedVersion)){
            return res.status(400).json({
                success: false,
                message: "Invalid version"
            });
        }
        if(warehouse.status === "DEACTIVATED"){ // yaha pr idempotency hai: same request repeat karne se resource ki state unnecessarily change nahi hoti.
            return res.status(200).json({
                success: true,
                message: "warehouse is already deactivated"
            });
        }
        const deactivatedWarehouse = await Warehouse.findOneAndUpdate(
            // Filter
            {
                _id: warehouseId,
                __v: expectedVersion,
                status:{$in: ["ACTIVE", "PAUSED"]},
            },
            // Update
            {
                $set: {status: "DEACTIVATED"},
                $inc: {__v: 1},
            },
            // Options 
            {
                new: true,
                runValidators: true,
            }
        );
        if(!deactivatedWarehouse){
            const latestWarehouse = await Warehouse.findById(warehouseId);
            if(!latestWarehouse){
                return res.status(404).json({
                    success: false,
                    message: "WareHouse not found"
                });
            } 
            if(latestWarehouse.status === "DEACTIVATED"){
                return res.status(200).json({
                    success: true,
                    message: "Warehouse already deactivated"
                });
            }
            return res.status(409).json({
                success: false,
                message: "Warehouse was modified by another admin. Fetch the latest data."
            });
        }
        return res.status(200).json({
            success: true,
            message: "Warehouse Deactivated successfully.",
            warehouse:deactivatedWarehouse,
        });
    }
    catch(error){
        console.log("Deactivate warehouse error", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while Deactivating the Warehouse"
        });
    }
}

exports.ActivateWareHouse = async (req, res)=>{
    try{
        const {warehouseId} = req.params;
        if(!mongoose.isObjectIdOrHexString(warehouseId)){
            return res.status(400).json({
                success: false,
                message: "Invalid WarehouseId"
            });
        }
        const {expectedVersion} = req.body;
        if(!isValidExpectedVersion(expectedVersion)){
            return res.status(400).json({
                success: false,
                message: "Invalid expectedVersion"
            });
        }

        const warehouse = await Warehouse.findById(warehouseId);
        if(!warehouse){
            return res.status(404).json({
                success: false,
                message: "warehouse does not exists."
            });
        }
        if(warehouse.status === "ACTIVE"){
            return res.status(200).json({
                success: true,
                message: "ActivateWarehouse is already active."
            });
        }
        const activatedWarehouse = await Warehouse.findOneAndUpdate(
            // Filtering.
            {
                _id: warehouseId,
                __v: expectedVersion,
                status: {$in: ["PAUSED", "DEACTIVATED"]}
            },
            // updation.
            {
                $set: {status: "ACTIVE"},
                $inc: {__v: 1},
            },
            // options:
            {
                new: true,
                runValidators: true
            },
        );

        if(!activatedWarehouse){
            const latestWarehouse = await Warehouse.findById(warehouseId);
            if(!latestWarehouse){
                return res.status(404).json({
                    success: false,
                    message: "Warehouse not found"
                });
            }
            if(latestWarehouse.status === "ACTIVE"){
                return res.status(200).json({
                    success: true,
                    message: "Warehouse already Active"
                });
            }
            return res.status(409).json({
                success: false,
                message: "Warehouse was modified by another admin. Fetch the latest data."
            });
        }
        return res.status(200).json({
            success: true,
            message: "Warehouse Activated successfully",
            warehouse:activatedWarehouse
        });
    }
    catch(error){
        console.error("Activation error", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while activatingwarehouse"
        });
    }
}

exports.PauseWareHouse = async (req, res)=>{
    try{
        const {warehouseId} = req.params;
        if(!mongoose.isObjectIdOrHexString(warehouseId)){
            return res.status(400).json({
                success: false,
                message: "Invalid WarehouseId"
            });
        }
        const {expectedVersion} = req.body;
        if(!isValidExpectedVersion(expectedVersion)){
            return res.status(400).json({
                success: false,
                message: "Invalid expectedVersion"
            });
        }

        const warehouse = await Warehouse.findById(warehouseId);
        if(!warehouse){
            return res.status(404).json({
                success: false,
                message: "warehouse does not exists."
            });
        }
        if(warehouse.status === "PAUSED"){
            return res.status(200).json({
                success: true,
                message: "pauseWarehouse is already Paused."
            });
        }
        const pauseWarehouse = await Warehouse.findOneAndUpdate(
            // Filtering.
            {
                _id: warehouseId,
                __v: expectedVersion,
                status: {$in: ["ACTIVE", "DEACTIVATED"]}
            },
            // updation.
            {
                $set: {status: "PAUSED"},
                $inc: {__v: 1},
            },
            // options:
            {
                new: true,
                runValidators: true
            },
        );

        if(!pauseWarehouse){
            const latestWarehouse = await Warehouse.findById(warehouseId);
            if(!latestWarehouse){
                return res.status(404).json({
                    success: false,
                    message: "Warehouse not found"
                });
            }
            if(latestWarehouse.status === "PAUSED"){
                return res.status(200).json({
                    success: true,
                    message: "Warehouse already Paused"
                });
            }
            return res.status(409).json({
                success: false,
                message: "Warehouse was modified by another admin. Fetch the latest data."
            });
        }
        return res.status(200).json({
            success: true,
            message: "Warehouse paused successfully",
            warehouse:pauseWarehouse,
        });
    }
    catch(error){
        console.error("pauseWarehouse error", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while pauseWarehouse"
        });
    }
}