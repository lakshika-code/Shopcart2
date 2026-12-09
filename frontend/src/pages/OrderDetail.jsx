import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import API from "../service/API";

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const getOrderDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/orders/${id}`, {
          withCredentials: true,
        });

        const data = response.data;

        const orderData =
          data?.order ||
          data?.data?.order ||
          data?.data ||
          data;

        if (!orderData?._id) {
          throw new Error("Order details not found.");
        }

        if (active) {
          setOrder(orderData);
        }
      } catch (err) {
        console.error(
          "ORDER DETAILS ERROR:",
          err.response?.data || err.message
        );

        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load order details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) {
      getOrderDetails();
    } else {
      setError("Order ID is missing.");
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <h2 className="text-xl font-semibold text-gray-700">
          Loading order details...
        </h2>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="text-center bg-white p-8 rounded-2xl shadow max-w-md w-full">
          <h2 className="text-2xl font-bold text-red-600">
            Order not found
          </h2>

          <p className="mt-3 text-gray-600">{error}</p>

          <button
            onClick={() => navigate("/my-orders")}
            className="mt-5 bg-gray-800 hover:bg-black text-white px-6 py-3 rounded-lg"
          >
            Back to My Orders
          </button>
        </div>
      </div>
    );
  }

  const address = order.shippingAddress || {};
  const items = Array.isArray(order.items) ? order.items : [];

  const getImageUrl = (item) => {
    const image =
      item.image ||
      item.product?.images?.[0] ||
      item.product?.image;

    if (!image) return "/placeholder.jpg";

    if (image.startsWith("http")) return image;

    return `http://localhost:5000/upload/${image}`;
  };

  const totalAmount = Number(
    order.totalAmount ?? order.total ?? 0
  );

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* SUCCESS MESSAGE */}
        <div className="bg-green-50 border border-green-300 text-green-800 p-5 rounded-2xl mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-3xl">
              ✓
            </div>

            <div>
              <h2 className="text-xl font-bold">
                {location.state?.successMessage ||
                  "Order Details"}
              </h2>

              <p className="text-sm mt-1">
                Thank you for shopping with ShopCart!
              </p>
            </div>
          </div>
        </div>

        {/* ORDER HEADER */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Order Details
              </h1>

              <p className="text-gray-500 mt-2 break-all">
                Order #{String(order._id).slice(-8)}
              </p>

              {order.createdAt && (
                <p className="text-gray-500 text-sm mt-1">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              )}
            </div>

            <span className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-semibold">
              {order.status || order.orderStatus || "Placed"}
            </span>
          </div>
        </div>

        {/* ORDER ITEMS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
          <h2 className="text-xl font-bold mb-5 text-gray-800">
            Ordered Items
          </h2>

          {items.length === 0 ? (
            <p className="text-gray-500">
              No products found in this order.
            </p>
          ) : (
            <div className="space-y-5">
              {items.map((item, index) => {
                const name =
                  item.name ||
                  item.product?.name ||
                  "Product";

                const price = Number(
                  item.price ?? item.product?.price ?? 0
                );

                const quantity = Number(item.quantity || 1);

                return (
                  <div
                    key={item._id || index}
                    className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-4 border-b border-gray-100 pb-5 last:border-0"
                  >
                    <div className="flex gap-4 items-center min-w-0">
                      <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                        <img
                          src={getImageUrl(item)}
                          alt={name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/placeholder.jpg";
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {name}
                        </h3>

                        <p className="text-gray-500 mt-1">
                          Price: ₹{price.toFixed(2)}
                        </p>

                        <p className="text-gray-500">
                          Quantity: {quantity}
                        </p>
                      </div>
                    </div>

                    <p className="font-bold text-gray-800">
                      ₹{(price * quantity).toFixed(2)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SHIPPING ADDRESS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">
            Shipping Address
          </h2>

          <div className="space-y-2 text-gray-600">
            <p>
              <strong className="text-gray-800">Name:</strong>{" "}
              {address.fullName || "N/A"}
            </p>

            <p>
              <strong className="text-gray-800">Phone:</strong>{" "}
              {address.phone || "N/A"}
            </p>

            <p>
              <strong className="text-gray-800">Address:</strong>{" "}
              {address.address || "N/A"}
            </p>

            <p>
              <strong className="text-gray-800">City:</strong>{" "}
              {address.city || "N/A"}
            </p>

            <p>
              <strong className="text-gray-800">State:</strong>{" "}
              {address.state || "N/A"}
            </p>

            <p>
              <strong className="text-gray-800">Pincode:</strong>{" "}
              {address.pincode || "N/A"}
            </p>
          </div>
        </div>

        {/* PAYMENT INFORMATION */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">
            Payment Information
          </h2>

          <div className="flex flex-wrap justify-between gap-3">
            <span className="text-gray-600">Payment Method</span>

            <span className="font-semibold text-gray-800">
              {order.paymentMethod || "COD"}
            </span>
          </div>

          {order.paymentStatus && (
            <div className="flex justify-between gap-3 mt-4">
              <span className="text-gray-600">Payment Status</span>

              <span className="font-semibold text-gray-800">
                {order.paymentStatus}
              </span>
            </div>
          )}
        </div>

        {/* TOTAL */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
          <div className="flex justify-between items-center gap-4 text-xl font-bold">
            <span>Total Amount</span>

            <span className="text-sky-600">
              ₹{totalAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => navigate("/my-orders")}
            className="bg-gray-700 hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-semibold"
          >
            ← My Orders
          </button>

          <button
            onClick={() => navigate("/products")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Continue Shopping
          </button>
        </div>

      </div>
    </div>
  );
}

export default OrderDetails;