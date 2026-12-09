import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../service/API";

function ProductCard({ product }) {
  const navigate = useNavigate();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Product image
  const imageUrl =
    product.images && product.images.length > 0
      ? `http://localhost:5000/uploads/${product.images[0]}`
      : "https://via.placeholder.com/300x300?text=No+Image";

  // =========================
  // ADD TO WISHLIST
  // =========================
  const addToWishlist = async () => {
    try {
      setWishlistLoading(true);

      const response = await API.post(
        "/wishlist/add",
        {
          productId: product._id,
        },
        {
          withCredentials: true,
        }
      );

      console.log("Wishlist:", response.data);

      setIsWishlisted(true);

      alert("Product added to wishlist ❤️");
    } catch (error) {
      console.log(error);

      if (error.response?.status === 401) {
        alert("Please login first");
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Unable to add to wishlist"
        );
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  // =========================
  // ADD TO CART
  // =========================
  const addToCart = async () => {
    try {
      setCartLoading(true);

      const response = await API.post(
        "/cart/add",
        {
          productId: product._id,
          quantity: 1,
        },
        {
          withCredentials: true,
        }
      );

      console.log("Cart:", response.data);

      alert("Product added to cart 🛒");

    } catch (error) {
      console.log(error);

      if (error.response?.status === 401) {
        alert("Please login first");
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Unable to add product to cart"
        );
      }
    } finally {
      setCartLoading(false);
    }
  };

  // =========================
  // VIEW CART
  // =========================
  const viewCart = () => {
    navigate("/cart");
  };

  // =========================
  // VIEW PRODUCT
  // =========================
  const viewProduct = () => {
    navigate(`/products/${product._id}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300">

      {/* ================= IMAGE ================= */}
      <div className="relative">

        <img
          src={imageUrl}
          alt={product.name}
          onClick={viewProduct}
          className="w-full h-56 object-cover cursor-pointer"
        />

        {/* Wishlist */}
        <button
          onClick={addToWishlist}
          disabled={wishlistLoading || isWishlisted}
          className="absolute top-3 right-3 bg-white w-10 h-10 rounded-full shadow flex items-center justify-center text-2xl hover:scale-110 transition"
        >
          {isWishlisted ? "❤️" : "♡"}
        </button>

      </div>

      {/* ================= DETAILS ================= */}
      <div className="p-4">

        {/* Category */}
        <p className="text-sm text-gray-500">
          {product.category}
        </p>

        {/* Product Name */}
        <h2
          onClick={viewProduct}
          className="text-lg font-semibold text-gray-800 mt-1 cursor-pointer hover:text-blue-600"
        >
          {product.name}
        </h2>

        {/* Description */}
        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
          {product.description}
        </p>

        {/* Price + Stock */}
        <div className="flex justify-between items-center mt-4">

          <span className="text-xl font-bold text-blue-600">
            ₹{product.price}
          </span>

          {product.stock > 0 ? (
            <span className="text-sm text-green-600">
              In Stock
            </span>
          ) : (
            <span className="text-sm text-red-600">
              Out of Stock
            </span>
          )}

        </div>

        {/* ================= ADD TO CART ================= */}
        <button
          onClick={addToCart}
          disabled={product.stock <= 0 || cartLoading}
          className={`w-full mt-4 py-2 rounded-lg text-white font-medium ${
            product.stock > 0
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {cartLoading
            ? "Adding..."
            : product.stock > 0
            ? "🛒 Add to Cart"
            : "Out of Stock"}
        </button>

        {/* ================= VIEW CART ================= */}
        <button
          onClick={viewCart}
          className="w-full mt-2 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 font-medium"
        >
          👀 View Cart
        </button>

        {/* ================= VIEW PRODUCT ================= */}
        <button
          onClick={viewProduct}
          className="w-full mt-2 text-sm text-gray-600 hover:text-blue-600"
        >
          View Product Details →
        </button>

      </div>
    </div>
  );
}

export default ProductCard;
