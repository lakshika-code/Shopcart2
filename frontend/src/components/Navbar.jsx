
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../service/API";

function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  // Update Navbar after login or logout
  useEffect(() => {
    const updateUser = () => {
      try {
        setUser(JSON.parse(localStorage.getItem("user")) || null);
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("userChanged", updateUser);

    return () => {
      window.removeEventListener("userChanged", updateUser);
    };
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      await API.post(
        "/auth/logout",
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("user");
      sessionStorage.removeItem("pendingCartProduct");

      setUser(null);
      window.dispatchEvent(new Event("userChanged"));

      navigate("/login");
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-bold text-indigo-600"
        >
          ShopCart 🛒
        </Link>

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center gap-5">

          <Link to="/" className="font-medium text-gray-700 hover:text-indigo-600">
            Home
          </Link>

          <Link to="/products" className="font-medium text-gray-700 hover:text-indigo-600">
            Products
          </Link>

          <Link to="/wishlist" className="font-medium text-gray-700 hover:text-red-500">
            ❤️ Wishlist
          </Link>

          <Link to="/cart" className="font-medium text-gray-700 hover:text-indigo-600">
            🛒 Cart
          </Link>

          <Link to="/my-orders" className="font-medium text-gray-700 hover:text-indigo-600">
            📦 My Orders
          </Link>

          {/* AI Chatbot Link */}
          <Link
            to="/chatbot"
            className="rounded-lg bg-purple-600 px-4 py-2 font-medium text-white transition hover:bg-purple-700"
          >
            🤖 AI Assistant
          </Link>

          {/* Logged-in user */}
          {user ? (
            <>
              <span className="font-semibold text-indigo-700">
                Hello, {user.name || "User"}
              </span>

              {/* Admin Dashboard */}
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="rounded-lg bg-gray-800 px-4 py-2 font-medium text-white hover:bg-gray-900"
                >
                  ⚙️ Admin Dashboard
                </Link>
              )}

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-red-500 px-4 py-2 font-medium text-red-600 transition hover:bg-red-500 hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="font-medium text-gray-700 hover:text-indigo-600">
                Login
              </Link>

              <Link to="/register" className="font-medium text-gray-700 hover:text-indigo-600">
                Register
              </Link>

              <Link
                to="/login"
                className="rounded-lg bg-gray-800 px-4 py-2 font-medium text-white hover:bg-gray-900"
              >
                ⚙️ Admin
              </Link>
            </>
          )}

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
