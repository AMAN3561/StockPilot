const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Warehouse = require("../models/Warehouse");
const { default: mongoose } = require("mongoose");

exports.login = async (req, res)=>{
    try{
        const {email, password} = req.body;
        if(typeof email !== "string" || !email.trim() || typeof password !== "string" || !password.trim()){
            return res.status(400).json({
                success: false,
                message: "Email and Password are required",
            });
        }
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+passwordHash");
        if(!user){
            return res.status(401).json({
                success: false,
                message: "User does not exits",
            });
        }
        if(!user.isActive){
            return res.status(401).json({
                success: false,
                message: "User is not active",
            });
        }
        const isvalidPass = await bcrypt.compare(password, user.passwordHash);
        if(!isvalidPass){
            return res.status(401).json({
                success: false,
                message: "Invalid Email and Password",
            });
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "24h"
            }
        );
        const options = {
            httpOnly: true,
            secure:process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24*60*60*1000,
        };
        return res
                .cookie("token", token, options)
                .status(200)
                .json({
                    success: true,
                    message: "User logged in successfully",
                    user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    assignedWarehouses: user.assignedWarehouses,
                    },
                });

    }catch(error){
        console.error("Login error", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error while logging up."
        });
    }
}

exports.signup = async (req, res)=>{
    try{
        const {name, email, password, role, assignedWarehouses} = req.body;
        if(!name || !email || !password || !role){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({
            email: normalizedEmail,
        });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists",
            });
        }
        const hashedpass = await bcrypt.hash(password, 10);
        const validRoles = [
            "Admin",
        "Warehouse_Manager",
        "Sales_Agent",
        "Inventory_Staff",
        "Procurement_Officer",
        "Auditor"
        ];
        if(!validRoles.includes(role)){
            return res.status(400).json({
                success: false,
                message: "Invalid user Role"
            });
        }
        let verifiedWarehouse = [];
        if(role !== "Admin"){
            if(!Array.isArray(assignedWarehouses)){
                return res.status(400).json({
                    success: false,
                    message:"Assigned warehouses must be an array"
                });
            }
            const requiedWareHouseRoles = [
                "Warehouse_Manager",
                "Inventory_Staff"
            ];
            if(requiedWareHouseRoles.includes(role) && assignedWarehouses.length === 0){
                return res.status(400).json({
                    success: false,
                    message:"At least one warehouse is required"
                });
            }
            // validate mongoDB objectID:
            const validIds = assignedWarehouses.every((id)=>
                typeof id === "string" &&
                mongoose.isObjectIdOrHexString(id)
            );

            if(!validIds){
                return res.status(400).json({
                    success: false,
                    message: "Invalid warehouse Id"
                });
            }
            /// check duplicate Ids:
            const warehouseIds = assignedWarehouses.map(
                (id)=> id.toLowerCase()
            );
            if(new Set(warehouseIds).size !== warehouseIds.length){
                return res.status(400).json({
                    success: false,
                    message: "Duplicate warehouse are not allowed"
                });
            }
            // Verify warehouses exist and are active
            const count = await Warehouse.countDocuments({
                _id: { $in: warehouseIds },
                status: "ACTIVE",
            });

            if (count !== warehouseIds.length) {
                return res.status(400).json({
                    success: false,
                    message: "One or more warehouses are invalid or inactive",
                });
            }
            verifiedWarehouse = warehouseIds;
        };
        const user = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passwordHash:hashedpass,
            role,
            assignedWarehouses: verifiedWarehouse,
        });
        return res.status(201).json({
            success: true,
            message: "Staff account created successfully",
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                assignedWarehouses: user.assignedWarehouses,
            },
        });
    }
    catch(error){
        console.error("error occur while signup", error);
        return res.status(500).json({
            success: false,
            message:"Internal server error in singup"
        });
    }
};

exports.changePassword = async (req, res)=>{
    try{
        const userDetails = await User.findById(req.user.id)
                                                            .select("+passwordHash");

        const {newpassword, oldpassword} = req.body;

        const ispasswordMatch = await bcrypt.compare(oldpassword, userDetails.passwordHash);
        if(!ispasswordMatch){
            return res.status(400).json({
                success: false,
                message: "The password is incorrect"
            });
        }
        const hashedPass = await bcrypt.hash(newpassword, 10);
        const UpdateduserDetails = await User.findByIdAndUpdate(
            req.user.id,
            {passwordHash: hashedPass},
            {new: true},
        );

        return res.status(201).json({
            success: false,
            message: "Password reset successfully"
        });
    }
    catch(error){
        return res.status(500).json({
            success: false,
            message: "Internal error in Password resetting"
        });
    }
};