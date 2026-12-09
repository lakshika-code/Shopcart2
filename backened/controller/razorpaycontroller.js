
const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");

const Order = require("../models/order");
const Product = require("../models/product");
const Cart = require("../models/cart");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const getUserId = (req) => req.user?.id || req.user?._id;

function validateAddress(address) {
  if (!address) return "Shipping address is required";

  const fields = [
    "fullName",
    "phone",
    "address",
    "city",
    "state",
    "pincode",
  ];

  for (const field of fields) {
    if (!String(address[field] || "").trim()) {
      return `${field} is required`;
    }
  }

  if (!/^[0-9]{10}$/.test(String(address.phone).trim())) {
    return "Phone number must be 10 digits";
  }

  if (!/^[0-9]{6}$/.test(String(address.pincode).trim())) {
    return "Pincode must be 6 digits";
  }

  return null;
}

// POST /api/razorpay/create-order
exports.createPaymentOrder = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const shippingAddress = req.body.shippingAddress;
    const addressError = validateAddress(shippingAddress);

    if (addressError) {
      return res.status(400).json({
        success: false,
        message: addressError,
      });
    }

    const cart = await Cart.findOne({ user: userId });

    if (!cart || !cart.items?.length) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    const items = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      const productId =
        cartItem.product?._id || cartItem.product;

      if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product in cart",
        });
      }

      const quantity = Number(cartItem.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid cart quantity",
        });
      }

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "A cart product no longer exists",
        });
      }

      if (Number(product.stock || 0) < quantity) {
        return res.status(409).json({
          success: false,
          message: `${product.name} does not have enough stock`,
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
        Array.isArray(product.images) && product.images.length
          ? product.images[0]
          : product.image || "";

      items.push({
        product: product._id,
        name: product.name,
        price,
        quantity,
        image,
      });

      subtotal += price * quantity;
    }

    const totalAmount = subtotal + 50;

    if (!Number.isSafeInteger(Math.round(totalAmount * 100))) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount",
      });
    }

    // Razorpay amount is in paise.
    const gatewayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `sc_${new mongoose.Types.ObjectId()}`,
    });

    // Save a pending order before opening Checkout.
    // Do NOT decrement stock or clear cart yet.
    const pendingOrder = await Order.create({
      user: userId,
      items,
      shippingAddress: {
        fullName: String(shippingAddress.fullName).trim(),
        phone: String(shippingAddress.phone).trim(),
        address: String(shippingAddress.address).trim(),
        city: String(shippingAddress.city).trim(),
        state: String(shippingAddress.state).trim(),
        pincode: String(shippingAddress.pincode).trim(),
      },
      totalAmount,
      paymentMethod: "RAZORPAY",
      paymentStatus: "pending",
      orderStatus: "placed",
      razorpayOrderId: gatewayOrder.id,
    });

    return res.status(201).json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: gatewayOrder.id,
      amount: gatewayOrder.amount,
      currency: gatewayOrder.currency,
      orderId: pendingOrder._id,
      customerName: shippingAddress.fullName,
    });

  } catch (error) {
    console.error("CREATE PAYMENT ORDER ERROR:", {
      message: error.message,
      description: error.error?.description,
      code: error.error?.code,
      statusCode: error.statusCode,
      name: error.name,
    });

    return res.status(500).json({
      success: false,
      message: "Unable to start payment",
      error:
        process.env.NODE_ENV === "development"
          ? error.error?.description || error.message
          : undefined,
    });
  }
};



// POST /api/razorpay/verify-payment
exports.verifyPayment = async (req, res) => {
  try {
    const userId = getUserId(req);

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !userId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details",
      });
    }

    // Find the server-side order belonging to this user.
    const order = await Order.findOne({
      user: userId,
      razorpayOrderId: razorpay_order_id,
      paymentMethod: "RAZORPAY",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    // Make retries safe after an already-completed payment.
    if (order.paymentStatus === "paid") {
      if (order.razorpayPaymentId !== razorpay_payment_id) {
        return res.status(409).json({
          success: false,
          message: "Payment ID does not match this order",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        orderId: order._id,
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${order.razorpayOrderId}|${razorpay_payment_id}`)
      .digest("hex");

    const supplied = Buffer.from(razorpay_signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      supplied.length !== expected.length ||
      !crypto.timingSafeEqual(supplied, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed",
      });
    }

    // Verify payment status with Razorpay, not only the browser response.
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== order.razorpayOrderId ||
      payment.status !== "captured" ||
      Number(payment.amount) !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or amount does not match",
      });
    }

    // Decrement stock only after confirmed payment.
    // Restore earlier decrements if a later item cannot be reserved.
    const stockChanges = [];

    for (const item of order.items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        { new: true }
      );

      if (!updated) {
        for (const change of stockChanges) {
          await Product.updateOne(
            { _id: change.product },
            { $inc: { stock: change.quantity } }
          );
        }

        // Payment has been captured, so this case needs refund/manual
        // reconciliation; do not falsely report a successful order.
        return res.status(409).json({
          success: false,
          paymentCaptured: true,
          message:
            "Payment was captured, but stock changed. Contact support for a refund.",
        });
      }

      stockChanges.push({
        product: item.product,
        quantity: item.quantity,
      });
    }

    try {
      order.paymentStatus = "paid";
      order.orderStatus = "confirmed";
      order.razorpayPaymentId = razorpay_payment_id;
      await order.save();
    } catch (saveError) {
      for (const change of stockChanges) {
        await Product.updateOne(
          { _id: change.product },
          { $inc: { stock: change.quantity } }
        );
      }
      throw saveError;
    }

    // Clear cart only after payment verification and order save.
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: [] } }
    );

    return res.status(200).json({
      success: true,
      message: "Payment verified and order confirmed",
      orderId: order._id,
    });
  } catch (error) {
    console.error("VERIFY PAYMENT:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification could not be completed",
    });
  }
};
