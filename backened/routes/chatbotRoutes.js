
const express = require("express");
const router = express.Router();

const { chatWithAI } = require("../controller/chatbotcontroller");

const rateLimit = require("express-rate-limit");

// Chatbot rate limiter
const chatbotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many messages. Please try again later."
  }
});

// Chatbot API
router.post("/", chatbotLimiter, chatWithAI);

module.exports = router;
