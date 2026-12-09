import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../service/API";

function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const navigate = useNavigate();

  // ==========================================
  // GET CART
  // ==========================================
  const getCart = async () => {
    try {
      setLoading(true);

      const response = await API.get("/cart", {
        withCredentials: true,
      });

      console.log("CART RESPONSE:", response.data);

      // Backend directly returns cart object
      // cart.items contains actual cart products
      const cartItems = Array.isArray(response.data?.items)
        ? response.data.items
        : [];

      console.log("CART ITEMS:", cartItems);

      setCart(cartItems);
    } catch (error) {
      console.log("GET CART ERROR:", error);

      if (error.response?.status === 401) {
        alert("Please login first");
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Unable to load cart"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD CART
  // ==========================================
  useEffect(() => {
    getCart();
  }, []);

  // ==========================================
  // UPDATE QUANTITY
  // ==========================================
  const updateQuantity = async (item, newQuantity) => {
    const product = item.product;

    if (!product) {
      alert("Product not found");
      return;
    }

    if (newQuantity < 1) {
      return;
    }

    if (newQuantity > product.stock) {
      alert(`Only ${product.stock} items are available`);
      return;
    }

    try {
      setUpdatingId(product._id);

      const response = await API.put(
        `/cart/update/${product._id}`,
        {
          quantity: newQuantity,
        },
        {
          withCredentials: true,
        }
      );

      console.log("UPDATE RESPONSE:", response.data);

      // Backend returns:
      // { message: "...", cart: {...} }
      if (response.data?.cart?.items) {
        setCart(response.data.cart.items);
      } else {
        await getCart();
      }
    } catch (error) {
      console.log("UPDATE QUANTITY ERROR:", error);

      if (error.response?.status === 401) {
        alert("Please login first");
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Unable to update quantity"
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // INCREASE
  // ==========================================
  const increaseQuantity = (item) => {
    updateQuantity(
      item,
      Number(item.quantity) + 1
    );
  };

  // ==========================================
  // DECREASE
  // ==========================================
  const decreaseQuantity = (item) => {
    const quantity = Number(item.quantity);

    if (quantity <= 1) {
      return;
    }

    updateQuantity(item, quantity - 1);
  };

  // ==========================================
  // REMOVE
  // ==========================================
  const removeFromCart = async (productId) => {
    if (!productId) {
      alert("Product ID not found");
      return;
    }

    try {
      setUpdatingId(productId);

      const response = await API.delete(
        `/cart/remove/${productId}`,
        {
          withCredentials: true,
        }
      );

      console.log("REMOVE RESPONSE:", response.data);

      if (response.data?.cart?.items) {
        setCart(response.data.cart.items);
      } else {
        await getCart();
      }
    } catch (error) {
      console.log("REMOVE ERROR:", error);

      if (error.response?.status === 401) {
        alert("Please login first");
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Unable to remove product"
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // CHECKOUT
  // ==========================================
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("Your cart is empty");
      return;
    }

    for (const item of cart) {
      const product = item.product;

      if (!product) {
        alert("One product in your cart is no longer available");
        return;
      }

      if (!item.quantity || item.quantity < 1) {
        alert(`Invalid quantity for ${product.name}`);
        return;
      }

      if (product.stock <= 0) {
        alert(`${product.name} is out of stock`);
        return;
      }

      if (item.quantity > product.stock) {
        alert(
          `${product.name} has only ${product.stock} items available`
        );
        return;
      }
    }

    navigate("/checkout");
  };

  // ==========================================
  // TOTAL PRICE
  // ==========================================
  const totalPrice = cart.reduce((total, item) => {
    if (!item.product) {
      return total;
    }

    const price = Number(item.product.price || 0);
    const quantity = Number(item.quantity || 0);

    return total + price * quantity;
  }, 0);

  // ==========================================
  // TOTAL ITEMS
  // ==========================================
  const totalItems = cart.reduce((total, item) => {
    return total + Number(item.quantity || 0);
  }, 0);

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h2 className="text-xl font-semibold">
          Loading cart...
        </h2>
      </div>
    );
  }

  // ==========================================
  // CART PAGE
  // ==========================================
  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center mb-8">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white max-w-xl mx-auto p-10 rounded-lg shadow text-center">

          <h2 className="text-2xl font-semibold mb-4">
            Your cart is empty
          </h2>

          <p className="text-gray-500 mb-6">
            Add some products to your cart.
          </p>

          <button
            onClick={() => navigate("/products")}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Continue Shopping
          </button>

        </div>
      ) : (

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* CART PRODUCTS */}
          <div className="lg:col-span-2 space-y-4">

            {cart.map((item) => {

              const product = item.product;

              if (!product) {
                return (
                  <div
                    key={item._id}
                    className="bg-white p-5 rounded-lg shadow"
                  >
                    <p className="text-red-500 font-semibold">
                      This product is no longer available.
                    </p>
                  </div>
                );
              }

              // ==================================
              // PRODUCT IMAGE
              // ==================================
              let imageUrl = "/placeholder.jpg";

              if (
                Array.isArray(product.images) &&
                product.images.length > 0
              ) {
                imageUrl = `http://localhost:5000/upload/${product.images[0]}`;
              }

              const isUpdating =
                updatingId === product._id;

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-lg shadow p-5 flex flex-col md:flex-row gap-5 items-center"
                >

                  {/* IMAGE */}
                  <img
                    src={imageUrl}
                    alt={product.name}
                    className="w-32 h-32 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.jpg";
                    }}
                  />

                  {/* PRODUCT DETAILS */}
                  <div className="flex-1">

                    <h2 className="text-xl font-semibold">
                      {product.name}
                    </h2>

                    <p className="text-gray-600 mt-2">
                      ₹{product.price}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Stock: {product.stock}
                    </p>

                    {/* QUANTITY */}
                    <div className="flex items-center gap-3 mt-4">

                      {/* MINUS */}
                      <button
                        type="button"
                        onClick={() =>
                          decreaseQuantity(item)
                        }
                        disabled={
                          Number(item.quantity) <= 1 ||
                          isUpdating
                        }
                        className="w-9 h-9 bg-gray-200 text-xl font-bold rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        −
                      </button>

                      {/* QUANTITY */}
                      <span className="w-10 text-center font-semibold text-lg">
                        {item.quantity}
                      </span>

                      {/* PLUS */}
                      <button
                        type="button"
                        onClick={() =>
                          increaseQuantity(item)
                        }
                        disabled={
                          Number(item.quantity) >=
                            Number(product.stock) ||
                          isUpdating
                        }
                        className="w-9 h-9 bg-gray-200 text-xl font-bold rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        +
                      </button>

                    </div>

                    {/* UPDATING */}
                    {isUpdating && (
                      <p className="text-sm text-blue-600 mt-2">
                        Updating...
                      </p>
                    )}

                  </div>

                  {/* SUBTOTAL + REMOVE */}
                  <div className="text-center">

                    <p className="font-bold text-lg mb-3">
                      ₹
                      {Number(product.price || 0) *
                        Number(item.quantity || 0)}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(product._id)
                      }
                      disabled={isUpdating}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 disabled:opacity-50"
                    >
                      Remove
                    </button>

                  </div>

                </div>
              );
            })}

          </div>

          {/* ORDER SUMMARY */}
          <div className="bg-white rounded-lg shadow p-6 h-fit">

            <h2 className="text-2xl font-bold mb-6">
              Order Summary
            </h2>

            <div className="flex justify-between mb-4">
              <span>Items</span>
              <span>{totalItems}</span>
            </div>

            <div className="flex justify-between mb-4">
              <span>Subtotal</span>
              <span>₹{totalPrice}</span>
            </div>

            <div className="flex justify-between mb-4">
              <span>Shipping</span>
              <span className="text-green-600">
                Free
              </span>
            </div>

            <hr className="my-4" />

            <div className="flex justify-between text-xl font-bold">
              <span>Total</span>
              <span>₹{totalPrice}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full bg-blue-600 text-white py-3 rounded-lg mt-6 hover:bg-blue-700"
            >
              Proceed to Checkout
            </button>

            <button
              type="button"
              onClick={() => navigate("/products")}
              className="w-full border border-gray-300 py-3 rounded-lg mt-3 hover:bg-gray-100"
            >
              Continue Shopping
            </button>

          </div>

        </div>
      )}
    </div>
  );
}

export default Cart;