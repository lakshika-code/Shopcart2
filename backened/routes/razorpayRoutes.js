
const express = require("express");
const router = express.Router();

// Import Razorpay controller functions
const {
  createPaymentOrder,
  verifyPayment,
} = require("../controller/razorpayController");

// Import authentication middleware
const authMiddleware = require("../middleware/authmiddleware");

// Create Razorpay order
router.post(
  "/create-order",
  authMiddleware,
  createPaymentOrder
);

// Verify Razorpay payment
router.post(
  "/verify-payment",
  authMiddleware,
  verifyPayment
);

module.exports = router;
