const express = require("express");

const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");

const cartcontroller = require("../controller/cartcontroller");

// ===============================
// ADD TO CART
// ===============================
router.post(
    "/add",
    authmiddleware,
    cartcontroller.addToCart
);

// ===============================
// GET CART
// ===============================
router.get(
    "/",
    authmiddleware,
    cartcontroller.getCart
);

// ===============================
// UPDATE QUANTITY
// ===============================
router.put(
    "/update/:productId",
    authmiddleware,
    cartcontroller.updateCartQuantity
);

// ===============================
// REMOVE FROM CART
// ===============================
router.delete(
    "/remove/:productID",
    authmiddleware,
    cartcontroller.removeFromCart
);

module.exports = router;