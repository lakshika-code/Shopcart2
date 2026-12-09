
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../service/API";

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");

  // ==========================================
  // GET CART
  // ==========================================
  const getCart = async () => {
    try {
      setLoadingCart(true);

      const response = await API.get("/cart", {
        withCredentials: true,
      });

      const cartItems = Array.isArray(response.data?.items)
        ? response.data.items
        : Array.isArray(response.data?.cart?.items)
        ? response.data.cart.items
        : Array.isArray(response.data?.cart)
        ? response.data.cart
        : Array.isArray(response.data)
        ? response.data
        : [];

      if (cartItems.length === 0) {
        alert("Your cart is empty");
        navigate("/cart");
        return;
      }

      setCart(cartItems);
    } catch (error) {
      console.error("GET CART ERROR:", error);
      console.error("SERVER ERROR:", error.response?.data);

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
      setLoadingCart(false);
    }
  };

  useEffect(() => {
    getCart();
  }, []);

  // ==========================================
  // INPUT CHANGE
  // ==========================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // TOTAL
  // Display only; backend calculates final amount.
  // ==========================================
  const subtotal = cart.reduce((sum, item) => {
    const product =
      item.product && typeof item.product === "object"
        ? item.product
        : null;

    const price = Number(product?.price ?? item.price ?? 0);
    const quantity = Number(item.quantity ?? 0);

    return sum + price * quantity;
  }, 0);

  const shipping = subtotal > 0 ? 50 : 0;
  const total = subtotal + shipping;

  // ==========================================
  // SHIPPING ADDRESS
  // ==========================================
  const getShippingAddress = () => ({
    fullName: formData.fullName.trim(),
    phone: formData.phone.trim(),
    address: formData.address.trim(),
    city: formData.city.trim(),
    state: formData.state.trim(),
    pincode: formData.pincode.trim(),
  });

  // ==========================================
  // VALIDATE CHECKOUT FORM
  // ==========================================
  const validateCheckout = () => {
    if (cart.length === 0) {
      alert("Your cart is empty");
      navigate("/cart");
      return false;
    }

    const requiredFields = [
      ["fullName", "Full Name"],
      ["phone", "Phone Number"],
      ["address", "Address"],
      ["city", "City"],
      ["state", "State"],
      ["pincode", "Pincode"],
    ];

    for (const [field, label] of requiredFields) {
      if (!String(formData[field] || "").trim()) {
        alert(`Please enter ${label}`);
        return false;
      }
    }

    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      alert("Phone number must be 10 digits");
      return false;
    }

    if (!/^[0-9]{6}$/.test(formData.pincode.trim())) {
      alert("Pincode must be 6 digits");
      return false;
    }

    for (const item of cart) {
      const product =
        item.product && typeof item.product === "object"
          ? item.product
          : null;

      if (!product?._id) {
        alert(
          "A product is missing from your cart. Please refresh your cart."
        );
        return false;
      }

      if (Number(product.stock ?? 0) <= 0) {
        alert(`${product.name} is out of stock`);
        return false;
      }

      if (Number(item.quantity) > Number(product.stock)) {
        alert(
          `${product.name} has only ${product.stock} items available`
        );
        return false;
      }
    }

    return true;
  };

  // ==========================================
  // RAZORPAY PAYMENT
  // Requires backend:
  // POST /api/razorpay/create-order
  // POST /api/razorpay/verify-payment
  // ==========================================
  const payWithRazorpay = async (shippingAddress) => {
    // First create the payment order on the backend.
    // Backend must calculate the amount from the DB cart.
    const response = await API.post(
      "/razorpay/create-order",
      { shippingAddress },
      { withCredentials: true }
    );

    const data = response.data;

    if (
      !data?.success ||
      !data?.keyId ||
      !data?.razorpayOrderId
    ) {
      throw new Error(
        data?.message || "Unable to create Razorpay order"
      );
    }

    if (!window.Razorpay) {
      throw new Error(
        "Razorpay Checkout did not load. Check index.html and refresh."
      );
    }

    // Keep the submit button busy until the popup closes
    // or verification completes.
    return new Promise((resolve) => {
      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;
        resolve();
      };

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "ShopCart",
        description: "ShopCart Order Payment",
        order_id: data.razorpayOrderId,

        prefill: {
          name: shippingAddress.fullName,
          contact: shippingAddress.phone,
        },

        notes: {
          address: shippingAddress.address,
        },

        theme: {
          color: "#0284c7",
        },

        handler: async function (paymentResponse) {
          try {
            // Verify payment on the backend.
            const verifyResponse = await API.post(
              "/razorpay/verify-payment",
              paymentResponse,
              { withCredentials: true }
            );

            if (verifyResponse.data?.success) {
              const orderID =
              verifyResponse.data?.order?._id||
              verifyResponse.data?.orderID ||
              verifyResponse.data?._id;
              if(!orderId){
              alert("Payment successfull, but order id was not returned .please check my orders.");
              navigate("/my-orders");
              return;
              }

              navigate(`/order-deatils/${orderID}`, {
                state: {
                  successMessage:
                    "Payment successful! Your order is confirmed.",
                },
              });
            } else {
              alert(
                verifyResponse.data?.message ||
                  "Payment verification is pending. Please check My Orders before trying again."
              );
            }
          } catch (error) {
            console.error("PAYMENT VERIFICATION ERROR:", error);
            console.error("SERVER ERROR:", error.response?.data);

            alert(
              error.response?.data?.message ||
                "Payment verification could not be completed. Check your order status before paying again."
            );
          } finally {
            finish();
          }
        },

        modal: {
          ondismiss: function () {
            // Closing the popup does not mean payment succeeded.
            finish();
          },
        },
      };

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", function (failure) {
        console.error("RAZORPAY PAYMENT FAILED:", failure.error);

        alert(
          failure.error?.description ||
            "Payment failed. You can try again."
        );

        finish();
      });

      checkout.open();
    });
  };

  // ==========================================
  // PLACE ORDER
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (placingOrder) return;

    if (!validateCheckout()) return;

    setPlacingOrder(true);

    try {
      const shippingAddress = getShippingAddress();

      // ----------------------------------------
      // RAZORPAY CHECKOUT
      // ----------------------------------------
      if (paymentMethod === "RAZORPAY") {
        await payWithRazorpay(shippingAddress);
        return;
      }

      // ----------------------------------------
      // COD ORDER
      // Keep existing /api/orders endpoint.
      // The backend calculates product prices
      // and totals from MongoDB.
      // ----------------------------------------
      const orderItems = cart.map((item) => {
        const product =
          item.product && typeof item.product === "object"
            ? item.product
            : null;

        return {
          product: product._id,
          quantity: Number(item.quantity),
        };
      });

      const orderData = {
        items: orderItems,
        shippingAddress,
        paymentMethod: "COD",
      };

      const response = await API.post(
        "/orders",
        orderData,
        { withCredentials: true }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Order could not be placed"
        );
      }

      const orderID = 
      response.data?.order?._id ||
      response.data?.orderID||
      response.data?._id;

      if(!orderID){
        console.error("order ID missing:", response.data);
        alert("order placed successfully,but order id was not returned by the server ");
        navigate("/my-orders");
        return;
      }
      
      

      navigate(`/order-details/${orderID}`, {
        state: {
          successMessage: "Your order has been placed successfully.",
        },
      });
    } catch (error) {
      console.error("CHECKOUT ERROR:", error);
      console.error("SERVER ERROR:", error.response?.data);

      if (error.response?.status === 401) {
        alert("Please login first");
        navigate("/login");
        return;
      }

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Order failed. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================
  if (loadingCart) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <h2 className="text-xl font-semibold text-slate-700">
          Loading checkout...
        </h2>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      <div className="max-w-6xl mx-auto mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
          Checkout
        </h1>

        <p className="text-slate-500 mt-2">
          Complete your order securely
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* LEFT SIDE */}
        <div className="lg:col-span-2 space-y-6">
          {/* DELIVERY INFORMATION */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center">
                📍
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Delivery Information
                </h2>
                <p className="text-sm text-slate-500">
                  Enter your shipping details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={10}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Address
              </label>
              <textarea
                name="address"
                rows="3"
                placeholder="House no, street, area..."
                value={formData.address}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none resize-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  placeholder="City"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  placeholder="State"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Pincode
                </label>
                <input
                  type="text"
                  name="pincode"
                  placeholder="6-digit pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  maxLength={6}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>
          </div>

          {/* PAYMENT METHOD */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                💳
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Payment Method
                </h2>
                <p className="text-sm text-slate-500">
                  Choose your preferred payment method
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label
                className={`cursor-pointer border-2 rounded-xl p-4 transition ${
                  paymentMethod === "COD"
                    ? "border-sky-500 bg-sky-50"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value)
                    }
                    className="w-5 h-5"
                  />

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      Cash on Delivery
                    </h3>
                    <p className="text-sm text-slate-500">
                      Pay when your order arrives
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`cursor-pointer border-2 rounded-xl p-4 transition ${
                  paymentMethod === "RAZORPAY"
                    ? "border-sky-500 bg-sky-50"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="RAZORPAY"
                    checked={paymentMethod === "RAZORPAY"}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value)
                    }
                    className="w-5 h-5"
                  />

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      Razorpay
                    </h3>
                    <p className="text-sm text-slate-500">
                      Pay securely online
                    </p>
                  </div>
                </div>
              </label>
            </div>

            {paymentMethod === "RAZORPAY" && (
              <p className="mt-4 text-sm text-green-700 bg-green-50 p-3 rounded-lg">
                Razorpay selected. Click the button below to
                continue to secure online payment.
              </p>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: ORDER SUMMARY */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-6">
            <h2 className="text-xl font-bold text-slate-800 mb-6">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto">
              {cart.map((item, index) => {
                const product =
                  item.product &&
                  typeof item.product === "object"
                    ? item.product
                    : null;

                if (!product) return null;

                const imageName =
                  Array.isArray(product.images) &&
                  product.images.length > 0
                    ? product.images[0]
                    : product.image || "";

                const imageUrl = imageName
                  ? imageName.startsWith("http")
                    ? imageName
                    : `http://localhost:5000/upload/${imageName}`
                  : "/placeholder.jpg";

                return (
                  <div
                    key={item._id || product._id || index}
                    className="flex gap-3 items-center"
                  >
                    <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/placeholder.jpg";
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-slate-800 line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-sm text-slate-500">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold text-slate-800">
                      ₹
                      {(
                        Number(product.price || 0) *
                        Number(item.quantity || 0)
                      ).toFixed(2)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-200 mt-6 pt-5 space-y-3">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>₹{shipping.toFixed(2)}</span>
              </div>

              <div className="border-t border-slate-200 pt-4 flex justify-between">
                <span className="text-lg font-bold text-slate-800">
                  Total
                </span>
                <span className="text-xl font-bold text-sky-600">
                  ₹{total.toFixed(2)}
                </span>
              </div>

              <p className="text-xs text-slate-500">
                Final payable amount is calculated and validated by
                the server.
              </p>
            </div>

            <button
              type="submit"
              disabled={placingOrder || loadingCart}
              className="w-full mt-6 bg-sky-500 hover:bg-sky-600 text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {placingOrder
                ? paymentMethod === "RAZORPAY"
                  ? "Processing Payment..."
                  : "Placing Order..."
                : paymentMethod === "RAZORPAY"
                ? "Pay with Razorpay →"
                : "Place Order →"}
            </button>

            <p className="text-xs text-center text-slate-500 mt-4">
              🔒 Your information is secure and protected
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Checkout;
