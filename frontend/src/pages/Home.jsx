
import React, { useEffect, useState } from "react";
import API from "../service/API";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products
  useEffect(() => {
    const getProducts = async () => {
      try {
        const response = await API.get("/products");
        setProducts(
          Array.isArray(response.data)
            ? response.data
            : response.data.products || []
        );
      } catch (err) {
        console.log(err);
        setError("Unable to load products");
      } finally {
        setLoading(false);
      }
    };

    getProducts();
  }, []);

  // Open selected category
  const openCategory = (category) => {
    navigate(
      category === "all"
        ? "/products"
        : `/products?category=${encodeURIComponent(category)}`
    );
  };

  // Add to Cart
  const addtocart = async (productId) => {
    try {
      const response = await API.post(
        "/cart/add",
        {
          productId,
          quantity: 1,
        },
        {
          withCredentials: true,
        }
      );

      alert(response.data.message || "Product added to cart");
    } catch (err) {
      console.log("Add to cart error:", err);

      if (
        err.response?.status === 401 ||
        err.response?.data?.message === "Please login first"
      ) {
        navigate("/login");
        return;
      }

      alert(
        err.response?.data?.message || "Failed to add product"
      );
    }
  };

  // Categories
  const categories = [
    {
      name: "Clothes",
      description: "Fashion & Style",
      icon: "👕",
      color: "bg-indigo-100",
    },
    {
      name: "Electronics",
      description: "Latest gadgets",
      icon: "📱",
      color: "bg-purple-100",
    },
    {
      name: "Shoes",
      description: "Trending footwear",
      icon: "👟",
      color: "bg-pink-100",
    },
    {
      name: "Accessories",
      description: "Complete your look",
      icon: "🎧",
      color: "bg-yellow-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* HERO SECTION */}
      <section className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
          <div className="grid items-center gap-10 md:grid-cols-2">

            <div className="text-white">
              <span className="mb-5 inline-block rounded-full bg-white/20 px-4 py-2 text-sm font-medium">
                ✨ New Collection Available
              </span>

              <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl">
                Shop Smart.
                <br />
                Shop <span className="text-yellow-300">ShopCart.</span>
              </h1>

              <p className="mb-8 max-w-lg text-lg text-white/90 md:text-xl">
                Discover amazing products at the best prices.
                Everything you need, all in one place.
              </p>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => openCategory("all")}
                  className="rounded-xl bg-white px-7 py-3 font-semibold text-indigo-600 shadow-lg transition hover:bg-gray-100"
                >
                  Shop Now →
                </button>

                <button
                  onClick={() => openCategory("all")}
                  className="rounded-xl border border-white px-7 py-3 font-semibold text-white transition hover:bg-white hover:text-indigo-600"
                >
                  Explore Products
                </button>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="rounded-3xl border border-white/20 bg-white/10 p-10 shadow-2xl backdrop-blur-lg">
                <div className="text-center text-9xl">🛍️</div>

                <div className="mt-6 rounded-2xl bg-white p-4 text-center shadow-lg">
                  <p className="font-bold text-gray-800">
                    Quality Products
                  </p>
                  <p className="text-sm text-gray-500">
                    Delivered to your doorstep
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="border-b bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4">

          {[
            ["🚚", "Free Delivery", "On selected orders"],
            ["🔒", "Secure Payment", "Secure checkout"],
            ["↩️", "Easy Returns", "Simple return policy"],
            ["⭐", "Quality Products", "Trusted products"],
          ].map(([icon, title, description]) => (
            <div key={title} className="flex items-center gap-3">
              <div className="text-3xl">{icon}</div>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-gray-500">{description}</p>
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Explore
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
            Shop by Category
          </h2>

          <p className="mt-3 text-gray-500">
            Click on a category to explore its products
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {categories.map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => openCategory(category.name)}
              className="group cursor-pointer rounded-2xl border bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8"
            >
              <div
                className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${category.color} text-4xl transition group-hover:scale-110`}
              >
                {category.icon}
              </div>

              <h3 className="mt-5 text-lg font-bold">
                {category.name}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {category.description}
              </p>

              <span className="mt-4 inline-block font-semibold text-indigo-600">
                Explore →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-gray-100 py-16">
        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                Our Products
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Featured Products
              </h2>

              <p className="mt-2 text-gray-500">
                Check out our latest products
              </p>
            </div>

            <button
              onClick={() => openCategory("all")}
              className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              View All →
            </button>
          </div>

          {loading && (
            <div className="py-10 text-center">
              <div className="inline-block animate-spin text-4xl">⏳</div>
              <p className="mt-3 text-gray-500">Loading products...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-100 p-4 text-center text-red-600">
              {error}
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="group overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${product._id}`)}
                    className="block w-full cursor-pointer"
                  >
                    <img
                      src={
                        product.images?.[0]
                          ? `http://localhost:5000/upload/${product.images[0]}`
                          : "https://placehold.co/400x300?text=Product"
                      }
                      alt={product.name}
                      className="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </button>

                  <div className="p-5">
                    <p className="mb-2 text-xs font-semibold uppercase text-indigo-600">
                      {product.category || "General"}
                    </p>

                    <h3 className="truncate text-lg font-bold text-gray-900">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {product.description || "Quality product from ShopCart"}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="text-2xl font-bold text-gray-900">
                        ₹{product.price}
                      </span>

                      <span className="text-sm text-gray-500">
                        Stock: {product.stock}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => addtocart(product._id)}
                      disabled={product.stock <= 0}
                      className="mt-5 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      {product.stock <= 0
                        ? "Out of Stock"
                        : "🛒 Add to Cart"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="py-16 text-center">
              <div className="text-6xl">🛍️</div>
              <h3 className="mt-4 text-xl font-semibold text-gray-700">
                No products found
              </h3>
              <p className="mt-2 text-gray-500">
                Products will appear here once added from Admin Dashboard.
              </p>
            </div>
          )}

        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 p-10 text-white md:p-14">
            <h2 className="text-3xl font-bold md:text-4xl">
              Stay Updated
            </h2>

            <p className="mt-3 text-white/80">
              Subscribe to get updates about new products and special offers.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert("Thank you for subscribing!");
              }}
              className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="min-w-0 flex-1 rounded-xl px-5 py-3 text-gray-900 outline-none"
              />

              <button
                type="submit"
                className="rounded-xl bg-white px-6 py-3 font-semibold text-indigo-600 transition hover:bg-gray-100"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">

            <div>
              <h2 className="text-2xl font-bold text-white">ShopCart 🛒</h2>
              <p className="mt-3 text-gray-400">
                Your one-stop destination for quality products.
              </p>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-white">Shop</h3>
              <button
                onClick={() => openCategory("all")}
                className="block hover:text-white"
              >
                All Products
              </button>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="mt-2 block hover:text-white"
              >
                Categories
              </button>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-white">Support</h3>
              <p>Contact Us</p>
              <p className="mt-2">Help Center</p>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-white">Follow Us</h3>
              <div className="flex gap-3 text-2xl">
                <span>📘</span>
                <span>📸</span>
                <span>🐦</span>
              </div>
            </div>

          </div>

          <div className="mt-8 border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
            © 2026 ShopCart. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}

export default Home;
