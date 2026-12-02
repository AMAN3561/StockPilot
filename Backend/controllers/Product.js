const Product = require("../models/Products");
const mongoose = require("mongoose");


exports.createProduct = async (req, res)=>{
    try{
        const {name, sku, unit} = req.body ?? {};

        if(typeof name !== "string" || !name.trim()){
            return res.status(400).json({
                success: false,
                message: "Product name is required"
            });
        }
        if(!sku || typeof sku !== "string" || !sku.trim()){
            return res.status(400).json({
                success: false, 
                message: "Sku is required"
            });
        }

        if(!unit || typeof unit !== "string" || !unit.trim()){
            return res.status(400).json({
                success: false,
                message:"Unit is required"
            });
        }
        const normalizedUnit = unit.trim();
        const allowedUnits = Product.schema.path("unit").enumValues;
        
        if(!allowedUnits.includes(normalizedUnit)){
            return res.status(400).json({
                success: false,
                message: "Invalid product unit"
            });
        }

        const newProduct = await Product.create({name, sku, unit:normalizedUnit});

        return res.status(201).json({
            success: true,
            Product:newProduct,
            message: "newProduct added"
        });
    }
    catch(error){
        console.error("CreateProduct failed", error);
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "SKU already exists"
            });
        }
        return res.status(500).json({
            success: false,
            message: "Failed to Fetch CreateProduct"
        });
    }
}

exports.getProductById = async(req, res)=>{
    try{
        const {productId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(productId)){
            return res.status(400).json({
                success: false,
                message: "Invalid productId"
            });
        }
        const product = await Product.findById(productId);

        if(product === null){
            return res.status(404).json({
                success: false,
                message: "product not found"
            });
        }
        return res.status(200).json({
            success: true,
            product,
            message: "Product is obtained"
        });
    }
    catch(error){
        console.error("getProductById error", error);
        return res.status(500).json({
            success: false,
            message: "Failed to Fetch"
        });
    }
}

exports.getProducts = async (req, res)=>{
    try{
        const rawPage = req.query.page;
        const page = Number(rawPage);

        const rawlimit = req.query.limit;
        const limit = Number(rawlimit);

        const isPageValid = Number.isInteger(page) && page > 0;
        const islimitValid = Number.isInteger(limit) && limit > 0 && limit <= 100;

        if(!isPageValid || !islimitValid){
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer and limit must be an integer from 1 to 100"
            });
        }

        const skip = (page -1)* limit;

        const products = await Product.find({})
                                            .sort({_id: 1})
                                            .skip(skip)
                                            .limit(limit);
        
        return res.status(200).json({
            success: true,
            products,
            page,
            limit,
        });
    }
    catch(error){
        return res.status(500).json({
            success: false,
            message: "Failed to getProduct"
        });
    }
}

exports.updateProduct = async (req, res)=>{
    try{

    }
    catch(error){
        
    }
}