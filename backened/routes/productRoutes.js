
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const Product = require("../models/Product");

const authmiddleware = require("../middleware/authmiddleware");
const adminmiddleware = require("../middleware/adminmiddleware");
const upload = require("../uploads/upload");

// Allowed sizes
const allowedSizes = ["S", "M", "L", "XL", "XXL"];

// ================================================
// HELPER: Parse sizes from FormData
// ================================================
const parseSizes = (value) => {
  if (value === undefined || value === null || value === "") {
    return [];
  }

  let parsedSizes;

  try {
    parsedSizes = Array.isArray(value)
      ? value
      : JSON.parse(value);
  } catch {
    throw new Error("Invalid sizes format.");
  }

  if (!Array.isArray(parsedSizes)) {
    throw new Error("Sizes must be an array.");
  }

  const validSizes = [...new Set(parsedSizes)];

  if (!validSizes.every((size) => allowedSizes.includes(size))) {
    throw new Error("Invalid size selected.");
  }

  return validSizes;
};

// ================================================
// CREATE PRODUCT
// POST /api/admin/products
// ================================================
router.post(
  "/",
  authmiddleware,
  adminmiddleware,
  upload.array("images", 5),
  async (req, res) => {
    try {
      console.log("BODY:", req.body);
      console.log("FILES:", req.files);

      const {
        name,
        description,
        price,
        category,
        stock
      } = req.body;

      if (!name || !description || !price || !category) {
        return res.status(400).json({
          success: false,
          message: "Name, description, price and category are required."
        });
      }

      if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        return res.status(400).json({
          success: false,
          message: "Price must be greater than 0."
        });
      }

      const stockValue =
        stock === undefined || stock === ""
          ? 0
          : Number(stock);

      if (!Number.isInteger(stockValue) || stockValue < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number."
        });
      }

      const images = (req.files || []).map(
        (file) => file.filename
      );

      if (images.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please upload at least one product image."
        });
      }

      const sizes = parseSizes(req.body.sizes);

      const product = await Product.create({
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        images,
        category,
        stock: stockValue,
        sizes
      });

      return res.status(201).json({
        success: true,
        message: "Product saved successfully",
        product
      });
    } catch (error) {
      console.error("Create Product Error:", error);

      return res.status(400).json({
        success: false,
        message: error.message || "Product creation failed."
      });
    }
  }
);

// ================================================
// GET ALL PRODUCTS
// GET /api/products
// Public
// ================================================
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      products
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products."
    });
  }
});

// ================================================
// GET SINGLE PRODUCT
// GET /api/products/:id
// Public
// ================================================
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    return res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    console.error("Get Single Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product."
    });
  }
});

// ================================================
// UPDATE PRODUCT
// PUT /api/admin/products/:id
// ================================================
router.put(
  "/:id",
  authmiddleware,
  adminmiddleware,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
      }

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found."
        });
      }

      const {
        name,
        description,
        price,
        category,
        stock
      } = req.body;

      if (name !== undefined) {
        if (!name.trim()) {
          return res.status(400).json({
            success: false,
            message: "Product name cannot be empty."
          });
        }

        product.name = name.trim();
      }

      if (description !== undefined) {
        product.description = description.trim();
      }

      if (price !== undefined) {
        if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
          return res.status(400).json({
            success: false,
            message: "Price must be greater than 0."
          });
        }

        product.price = Number(price);
      }

      if (category !== undefined) {
        product.category = category;
      }

      if (stock !== undefined) {
        const stockValue = Number(stock);

        if (!Number.isInteger(stockValue) || stockValue < 0) {
          return res.status(400).json({
            success: false,
            message: "Stock must be a non-negative whole number."
          });
        }

        product.stock = stockValue;
      }

      // Update sizes only when supplied
      if (req.body.sizes !== undefined) {
        product.sizes = parseSizes(req.body.sizes);
      }

      // Replace old images only if new images were uploaded
      const newImages = (req.files || []).map(
        (file) => file.filename
      );

      if (newImages.length > 0) {
        product.images = newImages;
      }

      const updatedProduct = await product.save();

      return res.status(200).json({
        success: true,
        message: "Product updated successfully",
        product: updatedProduct
      });
    } catch (error) {
      console.error("Update Product Error:", error);

      return res.status(400).json({
        success: false,
        message: error.message || "Product update failed."
      });
    }
  }
);

// ================================================
// DELETE PRODUCT
// DELETE /api/admin/products/:id
// ================================================
router.delete(
  "/:id",
  authmiddleware,
  adminmiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
      }

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found."
        });
      }

      await Product.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: "Product deleted successfully."
      });
    } catch (error) {
      console.error("Delete Product Error:", error);

      return res.status(500).json({
        success: false,
        message: "Product deletion failed."
      });
    }
  }
);

module.exports = router;
