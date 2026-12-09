
const express = require("express");
const router = express.Router();

const {
  createPaymentOrder,
  verifyPayment,
} = require("../controller/razorpayController");

// Import the SAME authentication middleware used by orderRoutes.js.
// Adjust the path/capitalization to match your existing file.
const authMiddleware = require("../middleware/authmiddleware");

router.post("/create-order", authMiddleware, createPaymentOrder);
router.post("/verify-payment", authMiddleware, verifyPayment);

module.exports = router;
