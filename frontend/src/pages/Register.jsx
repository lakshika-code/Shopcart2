
import React, { useState } from "react";
import { Link } from "react-router-dom";
import API from "../service/API";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [agreeterms, setagreeterms] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // =========================
  // Input Change
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });

    // Remove error while typing
    setErrors({
      ...errors,
      [name]: "",
    });
  };

  // =========================
  // Validation
  // =========================
  const validatioForm = () => {
    const newErrors = {};

    // Name validation
    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    } else if (form.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    } else if (!/^[A-Za-z ]+$/.test(form.name.trim())) {
      newErrors.name = "Name can contain only letters";
    }

    // Email validation
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email";
    }

    // Password validation
    if (!form.password.trim()) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password =
        "Password must be at least 6 characters";
    }

    // Terms validation
    if (!agreeterms) {
      newErrors.terms =
        "Please accept Terms and Conditions";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // =========================
  // Register
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!validatioForm()) {
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "/auth/register",
        form
      );

      alert(
        response.data.message ||
          "Registration successful!"
      );

      // Clear form
      setForm({
        name: "",
        email: "",
        password: "",
      });

      setagreeterms(false);
      setErrors({});
    } catch (error) {
      alert(
        error.response?.data?.message ||
          error.message ||
          "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 flex items-center justify-center px-4 py-10">

      {/* Register Card */}
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-extrabold text-blue-600 tracking-tight">
            ShopCart
          </h1>

          <p className="text-gray-500 mt-2">
            Create your account and start shopping
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">

          {/* Heading */}
          <div className="text-center mb-7">
            <h2 className="text-2xl font-bold text-gray-800">
              Create Account
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Join ShopCart today
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* ================= NAME ================= */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  👤
                </span>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-gray-400"
                />
              </div>

              {errors.name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            {/* ================= EMAIL ================= */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  ✉
                </span>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-gray-400"
                />
              </div>

              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* ================= PASSWORD ================= */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  🔒
                </span>

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-20 py-3 border border-gray-300 rounded-xl outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-gray-400"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.password}
                </p>
              )}
            </div>

            {/* ================= TERMS ================= */}
            <div className="flex items-start gap-2 text-sm text-gray-500">

              <input
                type="checkbox"
                checked={agreeterms}
                onChange={(e) => {
                  setagreeterms(
                    e.target.checked
                  );

                  if (e.target.checked) {
                    setErrors({
                      ...errors,
                      terms: "",
                    });
                  }
                }}
                className="mt-1 h-4 w-4 accent-blue-600"
              />

              <p>
                I agree to the{" "}
                <span className="text-blue-600 font-medium">
                  Terms & Conditions
                </span>
              </p>
            </div>

            {errors.terms && (
              <p className="text-red-500 text-sm -mt-3">
                {errors.terms}
              </p>
            )}

            {/* ================= BUTTON ================= */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-300 text-white font-semibold py-3 rounded-xl shadow-md hover:shadow-lg transition duration-200"
            >
              {loading
                ? "Creating Account..."
                : "Create Account"}
            </button>

          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-gray-200 flex-1"></div>

            <span className="text-xs text-gray-400 uppercase">
              OR
            </span>

            <div className="h-px bg-gray-200 flex-1"></div>
          </div>

          {/* Login */}
          <p className="text-center text-sm text-gray-600">
            Already have an account?{" "}

            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              Login
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          © 2026 ShopCart. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default Register;

