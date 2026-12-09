import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../service/API";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalSales: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/admin/dashboard", {
          withCredentials: true,
        });

        const data = response.data.stats || response.data;

        setStats({
          totalProducts: Number(data.totalProducts) || 0,
          totalUsers: Number(data.totalUsers) || 0,
          totalOrders: Number(data.totalOrders) || 0,
          totalSales: Number(data.totalSales) || 0,
        });
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(
          err.response?.data?.message ||
            "Dashboard data load nahi hua."
        );
      } finally {
        setLoading(false);
      }
    };

    getDashboardData();
  }, []);

  const cards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: "📦",
      color: "border-blue-500",
      link: "/admin/products",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
      color: "border-green-500",
      link: "/admin/users",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: "🛍️",
      color: "border-orange-500",
      link: "/admin/orders",
    },
    {
      title: "Total Sales",
      value: `₹${stats.totalSales.toLocaleString("en-IN")}`,
      icon: "💰",
      color: "border-purple-500",
      link: "/admin/orders",
    },
  ];

  const quickActions = [
    {
      title: "Add Product",
      description: "Add a new product to your store",
      icon: "➕",
      link: "/admin/add-product",
    },
    {
      title: "Manage Products",
      description: "Edit or delete products",
      icon: "📦",
      link: "/admin/products",
    },
    {
      title: "Manage Users",
      description: "View all registered customers",
      icon: "👥",
      link: "/admin/users",
    },
    {
      title: "Manage Orders",
      description: "View customer orders",
      icon: "🛒",
      link: "/admin/orders",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 md:flex">

      {/* Sidebar */}
      <aside className="w-full bg-slate-950 p-5 text-white md:fixed md:inset-y-0 md:left-0 md:w-64">

        <Link to="/admin" className="mb-8 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-2xl">
            🛒
          </span>

          <div>
            <h1 className="text-2xl font-bold">ShopCart</h1>
            <p className="text-xs tracking-widest text-gray-400">
              ADMIN PANEL
            </p>
          </div>
        </Link>

        <nav className="flex flex-wrap gap-2 md:flex-col">
          <Link
            to="/admin"
            className="rounded-lg bg-blue-600 px-4 py-3 hover:bg-blue-700"
          >
            📊 Dashboard
          </Link>

          <Link
            to="/admin/products"
            className="rounded-lg px-4 py-3 text-gray-300 hover:bg-white/10"
          >
            📦 Products
          </Link>

          <Link
            to="/admin/add-product"
            className="rounded-lg px-4 py-3 text-gray-300 hover:bg-white/10"
          >
            ➕ Add Product
          </Link>

          <Link
            to="/admin/users"
            className="rounded-lg px-4 py-3 text-gray-300 hover:bg-white/10"
          >
            👥 Users
          </Link>

          <Link
            to="/admin/orders"
            className="rounded-lg px-4 py-3 text-gray-300 hover:bg-white/10"
          >
            🛍️ Orders
          </Link>

          <Link
            to="/"
            className="rounded-lg px-4 py-3 text-gray-300 hover:bg-white/10"
          >
            🏠 Visit Store
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 md:ml-64 md:p-8">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-blue-600">OVERVIEW</p>

            <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
              Admin Dashboard
            </h2>

            <p className="mt-2 text-gray-500">
              Welcome back! Manage your ShopCart store.
            </p>
          </div>

          <button
            onClick={() => navigate("/admin/add-product")}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow hover:bg-blue-700"
          >
            + Add Product
          </button>
        </header>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <p>{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Statistics Cards */}
        <section>
          <h3 className="mb-5 text-xl font-bold text-slate-800">
            Store Statistics
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <Link
                key={card.title}
                to={card.link}
                className={`rounded-2xl border-l-4 ${card.color} bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {card.title}
                    </p>

                    <h3 className="mt-3 text-3xl font-extrabold text-slate-900">
                      {loading ? "..." : card.value}
                    </h3>
                  </div>

                  <span className="text-4xl">{card.icon}</span>
                </div>

                <p className="mt-5 text-sm font-medium text-blue-600">
                  View Details →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Sales Overview */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800">
            Sales Overview
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Total recorded revenue from your orders.
          </p>

          <div className="mt-5 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-700 p-6 text-white">
            <p className="text-sm text-blue-100">Total Revenue</p>

            <h2 className="mt-3 text-4xl font-extrabold">
              {loading
                ? "Loading..."
                : `₹${stats.totalSales.toLocaleString("en-IN")}`}
            </h2>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800">
            Quick Actions
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Manage your store from here.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                to={action.link}
                className="flex items-center gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-blue-400 hover:bg-blue-50"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-2xl">
                  {action.icon}
                </span>

                <div className="flex-1">
                  <h4 className="font-bold text-slate-800">
                    {action.title}
                  </h4>

                  <p className="mt-1 text-sm text-gray-500">
                    {action.description}
                  </p>
                </div>

                <span className="text-xl text-blue-600">→</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Users Section */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                User Management
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                View and manage all registered users.
              </p>
            </div>

            <button
              onClick={() => navigate("/admin/users")}
              className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
            >
              View All Users →
            </button>
          </div>

          <div
            onClick={() => navigate("/admin/users")}
            className="mt-5 cursor-pointer rounded-xl bg-green-50 p-5 transition hover:bg-green-100"
          >
            <p className="text-sm font-medium text-green-700">
              Total Registered Users
            </p>

            <h4 className="mt-2 text-3xl font-extrabold text-green-900">
              {loading ? "..." : stats.totalUsers}
            </h4>

            <p className="mt-2 text-sm text-green-700">
              Click here to open the users page →
            </p>
          </div>
        </section>

        {/* Order Management */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800">
            Order Management
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Check and manage customer purchases.
          </p>

          <button
            onClick={() => navigate("/admin/orders")}
            className="mt-5 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
          >
            View All Orders →
          </button>
        </section>

        {/* Footer */}
        <footer className="py-8 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} ShopCart Admin Panel
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;