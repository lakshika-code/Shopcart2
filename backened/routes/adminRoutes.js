
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Product = require("../models/product");
const User = require("../models/user");
const Order = require("../models/order");

const authmiddleware = require("../middleware/authmiddleware");
const adminmiddleware = require("../middleware/adminmiddleware");
const upload = require("../uploads/upload");

const allowedSizes = ["S", "M", "L", "XL", "XXL"];

// =====================================================
// ADMIN DASHBOARD
// GET /api/admin/dashboard
// =====================================================

router.get(
  "/dashboard",
  authmiddleware,
  adminmiddleware,
  async (req, res) => {
    try {
      const [
        totalProducts,
        totalUsers,
        totalOrders,
        salesResult,
      ] = await Promise.all([
        Product.countDocuments(),
        User.countDocuments({ role: "user" }),
        Order.countDocuments(),
        Order.aggregate([
          {
            $match: {
              status: {
                $nin: [
                  "cancelled",
                  "cancelled by user",
                  "Cancelled",
                  "Cancelled by user",
                  "canceled",
                  "Canceled",
                ],
              },
            },
          },
          {
            $group: {
              _id: null,
              totalSales: {
                $sum: { $ifNull: ["$totalAmount", 0] },
              },
            },
          },
        ]),
      ]);

      res.status(200).json({
        success: true,
        stats: {
          totalProducts,
          totalUsers,
          totalOrders,
          totalSales: salesResult[0]?.totalSales || 0,
        },
      });
    } catch (error) {
      console.error("Dashboard Error:", error);
      res.status(500).json({
        success: false,
        message: "Unable to load dashboard data",
      });
    }
  }
);

// =====================================================
// GET ALL USERS
// GET /api/admin/users
// =====================================================

router.get(
  "/users",
  authmiddleware,
  adminmiddleware,
  async (req, res) => {
    try {
      const users = await User.find()
        .select("-password")
        .sort({ _id: -1 });

      res.status(200).json({
        success: true,
        count: users.length,
        users,
      });
    } catch (error) {
      console.error("Fetch Users Error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch users",
      });
    }
  }
);

// =====================================================
// ADD PRODUCT
// POST /api/admin/products
// =====================================================

router.post(
  "/products",
  authmiddleware,
  adminmiddleware,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const {
        name,
        description,
        price,
        category,
        stock,
      } = req.body;

      if (
        !name?.trim() ||
        !description?.trim() ||
        price === undefined ||
        !category?.trim() ||
        stock === undefined
      ) {
        return res.status(400).json({
          success: false,
          message: "All product fields are required",
        });
      }

      const numericPrice = Number(price);
      const numericStock = Number(stock);

      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid price",
        });
      }

      if (!Number.isInteger(numericStock) || numericStock < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number",
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please upload at least one image",
        });
      }

      let sizes = [];

      if (req.body.sizes) {
        try {
          sizes = JSON.parse(req.body.sizes);
        } catch {
          return res.status(400).json({
            success: false,
            message: "Invalid sizes format",
          });
        }
      }

      if (
        !Array.isArray(sizes) ||
        sizes.some((size) => !allowedSizes.includes(size)) ||
        new Set(sizes).size !== sizes.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product sizes",
        });
      }

      const imageNames = req.files.map((file) => file.filename);

      const newProduct = await Product.create({
        name: name.trim(),
        description: description.trim(),
        price: numericPrice,
        category: category.trim(),
        stock: numericStock,
        sizes,
        images: imageNames,
      });

      res.status(201).json({
        success: true,
        message: "Product added successfully",
        product: newProduct,
      });
    } catch (error) {
      console.error("Add Product Error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Unable to add product",
      });
    }
  }
);

// =====================================================
// UPDATE PRODUCT
// PUT /api/admin/products/:id
// =====================================================

router.put(
  "/products/:id",
  authmiddleware,
  adminmiddleware,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      const {
        name,
        description,
        price,
        category,
        stock,
      } = req.body;

      if (
        !name?.trim() ||
        !description?.trim() ||
        !category?.trim() ||
        price === undefined ||
        stock === undefined
      ) {
        return res.status(400).json({
          success: false,
          message: "All product fields are required",
        });
      }

      const numericPrice = Number(price);
      const numericStock = Number(stock);

      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid price",
        });
      }

      if (!Number.isInteger(numericStock) || numericStock < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid stock",
        });
      }

      // Read retained images sent by the frontend.
      let existingImages = [];

      try {
        const rawImages = req.body.existingImages;

        if (rawImages !== undefined) {
          existingImages =
            typeof rawImages === "string"
              ? JSON.parse(rawImages)
              : rawImages;
        }

        if (
          !Array.isArray(existingImages) ||
          existingImages.some(
            (image) => typeof image !== "string" || !image.trim()
          )
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid existing images",
          });
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: "Invalid existing images format",
        });
      }

      // Keep only filenames, not full URLs.
      existingImages = existingImages.map((image) =>
        image.trim().split("/").pop()
      );

      const newImages = (req.files || []).map(
        (file) => file.filename
      );

      if (existingImages.length + newImages.length > 5) {
        return res.status(400).json({
          success: false,
          message: "Maximum 5 images allowed",
        });
      }

      const finalImages = [...existingImages, ...newImages];

      if (finalImages.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please keep or upload at least one image",
        });
      }

      // Validate sizes only when sent.
      if (req.body.sizes !== undefined) {
        let sizes;

        try {
          sizes = JSON.parse(req.body.sizes);
        } catch {
          return res.status(400).json({
            success: false,
            message: "Invalid sizes format",
          });
        }

        if (
          !Array.isArray(sizes) ||
          sizes.some((size) => !allowedSizes.includes(size)) ||
          new Set(sizes).size !== sizes.length
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid product sizes",
          });
        }

        product.sizes = sizes;
      }

      // Update product fields.
      product.name = name.trim();
      product.description = description.trim();
      product.price = numericPrice;
      product.category = category.trim();
      product.stock = numericStock;
      product.images = finalImages;

      await product.save();

      res.status(200).json({
        success: true,
        message: "Product updated successfully",
        product,
      });
    } catch (error) {
      console.error("Update Product Error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Unable to update product",
      });
    }
  }
);

module.exports = router;
