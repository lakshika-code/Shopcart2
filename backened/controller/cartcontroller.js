
const Cart = require("../models/cart");
const Product = require("../models/product");

// ===============================
// ADD TO CART
// ===============================
const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        // Check productId
        if (!productId) {
            return res.status(400).json({
                message: "Product ID is required"
            });
        }

        // Check quantity
        if (quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        // Find product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        // Check stock
        if (product.stock < quantity) {
            return res.status(400).json({
                message: "Not enough stock available"
            });
        }

        // Find user's cart
        let cart = await Cart.findOne({
            user: req.user.id
        });

        // ===============================
        // CREATE NEW CART
        // ===============================
        if (!cart) {
            cart = await Cart.create({
                user: req.user.id,
                items: [
                    {
                        product: product._id,
                        quantity: quantity,
                        price: product.price
                    }
                ]
            });

            await cart.populate("items.product");

            return res.status(201).json({
                message: "Product added to cart",
                cart
            });
        }

        // ===============================
        // CHECK EXISTING PRODUCT
        // ===============================
        const existingItem = cart.items.find(
            (item) =>
                item.product.toString() === productId
        );

        if (existingItem) {

            const newQuantity =
                existingItem.quantity + quantity;

            if (newQuantity > product.stock) {
                return res.status(400).json({
                    message: `Only ${product.stock} items available`
                });
            }

            existingItem.quantity = newQuantity;

        } else {

            cart.items.push({
                product: product._id,
                quantity: quantity,
                price: product.price
            });
        }

        await cart.save();

        await cart.populate("items.product");

        return res.status(200).json({
            message: "Product added to cart",
            cart
        });

    } catch (error) {
        console.log("ADD CART ERROR:", error);

        return res.status(500).json({
            message: "Failed to add product",
            error: error.message
        });
    }
};


// ===============================
// GET CART
// ===============================
const getCart = async (req, res) => {
    try {

        const cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product");

        // Cart doesn't exist
        if (!cart) {
            return res.status(200).json({
                items: []
            });
        }

        return res.status(200).json(cart);

    } catch (error) {

        console.log("GET CART ERROR:", error);

        return res.status(500).json({
            message: "Unable to get cart",
            error: error.message
        });
    }
};


// ===============================
// UPDATE CART QUANTITY
// ===============================
const updateCartQuantity = async (req, res) => {
    try {

        const { productId } = req.params;
        const { quantity } = req.body;

        console.log("UPDATE CART:", {
            productId,
            quantity,
            user: req.user.id
        });

        // Check product ID
        if (!productId) {
            return res.status(400).json({
                message: "Product ID is required"
            });
        }

        // Check quantity
        if (!quantity || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        // Find product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        // Check stock
        if (quantity > product.stock) {
            return res.status(400).json({
                message: `Only ${product.stock} items available`
            });
        }

        // Find user's cart
        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        // Find cart item
        const cartItem = cart.items.find(
            (item) =>
                item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({
                message: "Product is not in cart"
            });
        }

        // Update quantity
        cartItem.quantity = quantity;

        // Keep latest product price
        cartItem.price = product.price;

        await cart.save();

        // Populate product details
        await cart.populate("items.product");

        return res.status(200).json({
            message: "Cart quantity updated",
            cart
        });

    } catch (error) {

        console.log("UPDATE CART ERROR:", error);

        return res.status(500).json({
            message: "Unable to update cart quantity",
            error: error.message
        });
    }
};


// ===============================
// REMOVE FROM CART
// ===============================
const removeFromCart = async (req, res) => {
    try {

        const { productID } = req.params;

        if (!productID) {
            return res.status(400).json({
                message: "Product ID is required"
            });
        }

        // Find user's cart
        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        // Remove product
        cart.items = cart.items.filter(
            (item) =>
                item.product.toString() !== productID
        );

        await cart.save();

        await cart.populate("items.product");

        return res.status(200).json({
            message: "Product removed from cart",
            cart
        });

    } catch (error) {

        console.log("REMOVE CART ERROR:", error);

        return res.status(500).json({
            message: "Failed to remove product",
            error: error.message
        });
    }
};


// ===============================
// EXPORT
// ===============================
module.exports = {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart
};
