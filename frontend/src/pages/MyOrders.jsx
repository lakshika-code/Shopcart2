
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../service/API";

function MyOrders() {
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");

  // ==========================================
  // GET MY ORDERS
  // ==========================================
  useEffect(() => {
    const getOrders = async () => {
      try {
        const response = await API.get("/orders/my-orders", {
          withCredentials: true,
        });

        setOrders(response.data.orders || []);
      } catch (error) {
        console.log(
          "MY ORDERS ERROR:",
          error.response?.data || error.message
        );

        if (error.response?.status === 401) {
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    getOrders();
  }, [navigate]);

  // ==========================================
  // SUCCESS MESSAGE
  // ==========================================
  useEffect(() => {
    if (location.state?.orderPlaced) {
      setSuccessMessage(
        location.state.message || "Order placed successfully!"
      );

      // Browser history se state remove
      window.history.replaceState({}, document.title);

      // 4 seconds ke baad message hide
      const timer = setTimeout(() => {
        setSuccessMessage("");
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [location.state]);

  if (loading) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl">Loading orders...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">

      <div className="max-w-6xl mx-auto">

        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-5 py-4 rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">✓</span>

              <div>
                <h2 className="font-bold text-lg">
                  Order Placed Successfully!
                </h2>

                <p>{successMessage}</p>
              </div>
            </div>
          </div>
        )}

        <h1 className="text-3xl font-bold mb-8">
          My Orders
        </h1>

        {orders.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            <h2 className="text-xl font-semibold">
              No orders found
            </h2>

            <button
              onClick={() => navigate("/products")}
              className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-lg"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-6">

            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white p-6 rounded-xl shadow"
              >

                <div className="flex justify-between items-center mb-5">
                  <div>
                    <h2 className="font-bold">
                      Order #{order._id.slice(-8)}
                    </h2>

                    <p className="text-gray-500 text-sm">
                      {new Date(
                        order.createdAt
                      ).toLocaleString()}
                    </p>
                  </div>

                  <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full">
                    {order.status || "Placed"}
                  </span>
                </div>

                {/* ORDER ITEMS */}
                <div className="space-y-4">

                  {order.items?.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between border-b pb-4"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {item.name}
                        </h3>

                        <p className="text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="font-semibold">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}

                </div>

                {/* TOTAL */}
                <div className="flex justify-between mt-5 text-lg font-bold">
                  <span>Total Amount</span>

                  <span>
                    ₹{order.totalAmount}
                  </span>
                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}
<button
  onClick={() => navigate(`/orders/${order._id}`)}
  className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
>
  View Details
</button>

export default MyOrders;

