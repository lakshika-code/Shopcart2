
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../service/API";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage("");
  };

  // Validation
  const validate = () => {
    const newErrors = {};

    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
        form.email.trim()
      )
    ) {
      newErrors.email = "Please enter a valid email";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password =
        "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setLoading(true);
      setMessage("");

      const response = await API.post(
        "/auth/login",
        {
          email: form.email.trim(),
          password: form.password,
        },
        {
          withCredentials: true,
        }
      );

      console.log("Login response:", response.data);

      const user = response.data.user;

      if (!user) {
        setMessage(
          "Login response does not contain user details."
        );
        return;
      }

      // Save user details for Navbar display.
      // Never save the JWT token here.
      localStorage.setItem("user", JSON.stringify(user));

      // Notify Navbar and other components.
      window.dispatchEvent(new Event("userChanged"));

      // Pending product
      const pendingProduct = sessionStorage.getItem(
        "pendingCartProduct"
      );

      // Admin login
      if (user.role === "admin") {
        sessionStorage.removeItem("pendingCartProduct");

        setMessage("Admin login successful!");

        setTimeout(() => {
          navigate("/admin", { replace: true });
        }, 500);

        return;
      }

      // Normal user login
      if (user.role !== "user") {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("userChanged"));

        setMessage(
          "You are not authorized to access this account."
        );
        return;
      }

      // Add pending product to cart
      if (pendingProduct) {
        try {
          await API.post(
            "/cart/add",
            {
              productId: pendingProduct,
              quantity: 1,
            },
            {
              withCredentials: true,
            }
          );

          sessionStorage.removeItem("pendingCartProduct");

          setMessage(
            `Welcome ${user.name}! Login successful. Product added to cart.`
          );

          setTimeout(() => {
            navigate("/cart", { replace: true });
          }, 800);
        } catch (cartError) {
          console.error("Cart error:", cartError);

          setMessage(
            `Welcome ${user.name}! Login successful, but product could not be added to cart.`
          );

          setTimeout(() => {
            navigate("/products", { replace: true });
          }, 1000);
        }
      } else {
        setMessage(`Welcome ${user.name}! Login successful!`);

        setTimeout(() => {
          navigate("/products", { replace: true });
        }, 500);
      }
    } catch (error) {
      console.error("Login error:", error);

      setMessage(
        error.response?.data?.message ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-blue-600">
            ShopCart
          </h1>

          <h2 className="mt-2 text-2xl font-semibold text-gray-800">
            Welcome Back
          </h2>

          <p className="mt-1 text-gray-500">
            Login to your account
          </p>
        </div>

        {message && (
          <div
            className={`mb-4 rounded-lg p-3 text-center text-sm ${
              message.toLowerCase().includes("successful") ||
              message.toLowerCase().includes("added")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="mb-4">
            <label className="mb-1 block font-medium text-gray-700">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className={`w-full rounded-lg border px-4 py-2 outline-none focus:ring-2 ${
                errors.email
                  ? "border-red-500 focus:ring-red-200"
                  : "border-gray-300 focus:ring-blue-200"
              }`}
            />

            {errors.email && (
              <p className="mt-1 text-sm text-red-500">
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="mb-5">
            <label className="mb-1 block font-medium text-gray-700">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={`w-full rounded-lg border px-4 py-2 pr-20 outline-none focus:ring-2 ${
                  errors.password
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:ring-blue-200"
                }`}
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
                className="absolute right-3 top-2 text-sm text-blue-600"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1 text-sm text-red-500">
                {errors.password}
              </p>
            )}
          </div>

          {/* Login button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:underline"
          >
            Register
          </Link>
        </p>

        <p className="mt-4 text-center text-sm text-gray-500">
          Admin? Login with your admin account.
        </p>
      </div>
    </div>
  );
}

export default Login;
