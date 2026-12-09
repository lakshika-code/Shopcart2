
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../service/API";

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/orders/admin/all", {
        withCredentials: true,
      });

      console.log("ADMIN ORDERS RESPONSE:", response.data);

      const data = response.data;

      const ordersData = Array.isArray(data)
        ? data
        : data?.orders ??
          data?.data ??
          data?.allOrders;

      if (!Array.isArray(ordersData)) {
        throw new Error(
          "Backend response does not contain an orders array."
        );
      }

      setOrders(ordersData);
    } catch (err) {
      console.error(
        "Fetch orders error:",
        err.response?.data || err
      );

      setOrders([]);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch orders when page opens
  useEffect(() => {
    fetchOrders();
  }, []);

  // Search by order ID or customer name
  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase().trim();

    const orderId = String(order._id || "").toLowerCase();

    const customerName = String(
      order.shippingAddress?.fullName ||
        order.user?.name ||
        ""
    ).toLowerCase();

    return (
      orderId.includes(searchText) ||
      customerName.includes(searchText)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Loading orders...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Manage Orders
          </h1>

          <p className="mt-2 text-gray-500">
            View and manage customer orders
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Refresh Orders
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <p className="font-semibold">Unable to load orders</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-sm">
            Check the backend API route and admin login.
          </p>

          <button
            type="button"
            onClick={fetchOrders}
            className="mt-3 font-semibold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-gray-500">Total Orders</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-800">
            {orders.length}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-gray-500">Placed Orders</p>
          <h2 className="mt-2 text-2xl font-bold text-blue-600">
            {
              orders.filter(
                (order) =>
                  (order.orderStatus || "placed") === "placed"
              ).length
            }
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-gray-500">Delivered Orders</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {
              orders.filter(
                (order) => order.orderStatus === "delivered"
              ).length
            }
          </h2>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl bg-white p-5 shadow">
        <input
          type="text"
          placeholder="Search by order ID or customer name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-5 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr
                  key={order._id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap p-4 font-medium">
                    #{String(order._id || "").slice(-6).toUpperCase()}
                  </td>

                  <td className="p-4">
                    <p className="font-medium text-gray-800">
                      {order.shippingAddress?.fullName ||
                        order.user?.name ||
                        "Unknown"}
                    </p>

                    <p className="text-sm text-gray-500">
                      {order.user?.email || ""}
                    </p>
                  </td>

                  <td className="whitespace-nowrap p-4">
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString(
                          "en-IN"
                        )
                      : "N/A"}
                  </td>

                  <td className="whitespace-nowrap p-4">
                    {order.paymentMethod || "COD"}
                  </td>

                  <td className="whitespace-nowrap p-4 font-semibold">
                    ₹
                    {Number(order.totalAmount || 0).toLocaleString(
                      "en-IN"
                    )}
                  </td>

                  <td className="p-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${
                        order.orderStatus === "delivered"
                          ? "bg-green-100 text-green-800"
                          : order.orderStatus === "cancelled"
                          ? "bg-red-100 text-red-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {order.orderStatus || "placed"}
                    </span>
                  </td>

                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/admin/orders/${order._id}`)
                      }
                      className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-gray-500"
                  >
                    {search
                      ? "No matching orders found."
                      : "No orders found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminOrders;