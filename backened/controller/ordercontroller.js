
const mongoose = require("mongoose");

const Order = require("../models/order");
const Product = require("../models/product");
const Cart = require("../models/cart");

// ======================================================
// CREATE ORDER
// POST /api/orders
// ======================================================
const createOrder = async (req, res) => {
  try {
    console.log("CREATE ORDER:", req.body);
    console.log("LOGGED IN USER:", req.user);

    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const {
      items,
      shippingAddress,
      paymentMethod = "COD",
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    if (!shippingAddress) {
      return res.status(400).json({
        success: false,
        message: "Shipping address is required",
      });
    }

    const requiredFields = [
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "pincode",
    ];

    for (const field of requiredFields) {
      if (
        !shippingAddress[field] ||
        String(shippingAddress[field]).trim() === ""
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} is required`,
        });
      }
    }

    const phone = String(shippingAddress.phone).trim();
    const pincode = String(shippingAddress.pincode).trim();

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be 10 digits",
      });
    }

    if (!/^[0-9]{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Pincode must be 6 digits",
      });
    }

    if (!["COD", "RAZORPAY"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Razorpay is not integrated yet.
    if (paymentMethod === "RAZORPAY") {
      return res.status(400).json({
        success: false,
        message:
          "Razorpay is not integrated yet. Please select COD.",
      });
    }

    // -----------------------------------------------
    // Validate products and calculate total
    // -----------------------------------------------
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      if (
        !item.product ||
        !mongoose.Types.ObjectId.isValid(item.product)
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid product ID is required",
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity",
        });
      }

      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
          productId: item.product,
        });
      }

      const stock = Number(product.stock || 0);

      if (stock < quantity) {
        return res.status(400).json({
          success: false,
          message:
            stock <= 0
              ? `${product.name} is out of stock`
              : `Only ${stock} items of ${product.name} are available`,
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${product.name}`,
        });
      }

      const image =
        Array.isArray(product.images) && product.images.length > 0
          ? product.images[0]
          : product.image || "";

      orderItems.push({
        product: product._id,
        name: product.name,
        price,
        quantity,
        image,
      });

      subtotal += price * quantity;
    }

    const shippingCharge = subtotal > 0 ? 50 : 0;
    const totalAmount = subtotal + shippingCharge;

    // -----------------------------------------------
    // Reserve/decrement stock safely
    // -----------------------------------------------
    const stockChanges = [];

    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        { new: true }
      );

      if (!updatedProduct) {
        // Restore any stock already decremented.
        for (const change of stockChanges) {
          await Product.updateOne(
            { _id: change.product },
            { $inc: { stock: change.quantity } }
          );
        }

        return res.status(409).json({
          success: false,
          message: `${item.name} stock changed. Please refresh your cart.`,
        });
      }

      stockChanges.push({
        product: item.product,
        quantity: item.quantity,
      });
    }

    // -----------------------------------------------
    // Create order
    // -----------------------------------------------
    let order;

    try {
      order = await Order.create({
        user: userId,
        items: orderItems,

        shippingAddress: {
          fullName: String(shippingAddress.fullName).trim(),
          phone,
          address: String(shippingAddress.address).trim(),
          city: String(shippingAddress.city).trim(),
          state: String(shippingAddress.state).trim(),
          pincode,
        },

        totalAmount,
        paymentMethod,
        paymentStatus: "pending",
        orderStatus: "placed",
      });
    } catch (orderError) {
      // Restore stock if order creation fails.
      for (const change of stockChanges) {
        await Product.updateOne(
          { _id: change.product },
          { $inc: { stock: change.quantity } }
        );
      }

      throw orderError;
    }

    // -----------------------------------------------
    // Clear user's cart
    // -----------------------------------------------
    try {
      await Cart.findOneAndUpdate(
        { user: userId },
        { $set: { items: [] } }
      );
    } catch (cartError) {
      console.error("CART CLEAR ERROR:", cartError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);

    if (error.name === "ValidationError") {
      const errors = {};

      for (const field in error.errors) {
        errors[field] = error.errors[field].message;
      }

      return res.status(400).json({
        success: false,
        message: "Order validation failed",
        errors,
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid ID provided",
        error: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Order creation failed",
      error: error.message,
    });
  }
};


// ======================================================
// GET MY ORDERS
// GET /api/orders/my-orders
// ======================================================
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const orders = await Order.find({ user: userId })
      .populate("items.product", "name price images image category stock")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET MY ORDERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
      error: error.message,
    });
  }
};


// ======================================================
// GET ORDER BY ID - USER
// GET /api/orders/:id
// ======================================================
const getOrderById = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const orderId = req.params.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    })
      .populate("items.product", "name price images image category stock")
      .populate("user", "name email");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details fetched successfully",
      order,
    });
  } catch (error) {
    console.error("GET ORDER DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get order details",
      error: error.message,
    });
  }
};


// ======================================================
// GET ADMIN ORDER BY ID
// GET /api/admin/orders/:id (if mounted on /api/admin)
// ======================================================
const getAdminOrderById = async (req, res) => {
  try {
    const orderId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(orderId)
      .populate("user", "name email")
      .populate(
        "items.product",
        "name price images image category stock"
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Admin order details fetched successfully",
      order,
    });
  } catch (error) {
    console.error("GET ADMIN ORDER DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get order details",
      error: error.message,
    });
  }
};


// ======================================================
// GET ALL ORDERS FOR ADMIN
// GET /api/admin/orders
// ======================================================
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate(
        "items.product",
        "name price images image category stock"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "All orders fetched successfully",
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET ALL ORDERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
      error: error.message,
    });
  }
};


// ======================================================
// EXPORT CONTROLLERS
// ======================================================
module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAdminOrderById,
  getAllOrders,
};