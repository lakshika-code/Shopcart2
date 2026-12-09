
const Product = require("../models/Product");

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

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

    // Existing images
    let existingImages = [];

    if (req.body.existingImages) {
      existingImages = JSON.parse(
        req.body.existingImages
      );
    }

    // New images
    const newImages = (req.files || []).map(
      (file) => file.filename
    );

    // Update product details
    product.name = name;
    product.description = description;
    product.price = Number(price);
    product.category = category;
    product.stock = Number(stock);

    // Update images
    product.images = [
      ...existingImages,
      ...newImages,
    ];

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });

  } catch (error) {
    console.log("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  updateProduct,
};
