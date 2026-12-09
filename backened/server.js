const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

require("dotenv").config();

const app = express();

// ===============================
// Middleware
// ===============================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

// ===============================
// Static Upload Folder
// ===============================

app.use(
  "/upload",
  express.static(path.join(__dirname, "uploads"))
);

// ===============================
// Logger Middleware
// ===============================

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// ===============================
// MongoDB Connection
// ===============================

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err);
  });

// ===============================
// Home Route
// ===============================

app.get("/", (req, res) => {
  res.json({
    message: "ShopCart backend running"
  });
});

// ===============================
// Routes
// ===============================

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const adminRoutes = require("./routes/adminRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const razorpayRoutes = require("./routes/razorpayRoutes");
const chatbotRoutes = require("./routes/chatBotRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/razorpay",razorpayRoutes);
app.use("/api/chatbot",chatbotRoutes);

// ===============================
// Start Server
// ===============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
}); 
