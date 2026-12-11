
const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAdminOrderById,
  getAllOrders,
} = require("../controller/ordercontroller");

const authmiddleware = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminmiddleware");

// Create order
router.post("/", authmiddleware, createOrder);

// Get all orders for admin
router.get(
  "/admin/all",
  authmiddleware,
  adminMiddleware,
  getAllOrders
);

// Get single admin order
router.get(
  "/admin/:id",
  authmiddleware,
  adminMiddleware,
  getAdminOrderById
);

// Get logged-in user's orders
router.get("/my-orders", authmiddleware, getMyOrders);

// Get single customer's order
router.get("/:id", authmiddleware, getOrderById);

module.exports = router;
