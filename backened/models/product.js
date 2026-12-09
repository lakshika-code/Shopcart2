
const mongoose = require("mongoose");

// ========================================
// PRODUCT SCHEMA
// ========================================

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
    },

    images: {
      type: [String],
      default: [],
    },

    category: {
      type: String,
      required: true,
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
    },


  sizes: {
  type: [String],
  enum: ["S", "M", "L", "XL", "XXL"],
  default: ["S", "M", "L", "XL", "XXL"]
},
},
  {
    timestamps: true,
  }
);

// ========================================
// PRODUCT MODEL
// ========================================

const Product =
  mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);

// ========================================
// EXPORT
// ========================================

module.exports = Product;
