const express = require("express");

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist
} = require("../controller/wishlistcontroller");

const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();


// Add product
router.post(
  "/",
  authMiddleware,
  addToWishlist
);


// Get wishlist
router.get(
  "/",
  authMiddleware,
  getWishlist
);


// Remove product
router.delete(
  "/:productId",
  authMiddleware,
  removeFromWishlist
);


// Clear wishlist
router.delete(
  "/",
  authMiddleware,
  clearWishlist
);


module.exports = router;