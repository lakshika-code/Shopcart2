
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../service/API";

function Products() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read category from URL
  const selectedCategory = searchParams.get("category") || "";

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(selectedCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [stock, setStock] = useState("");
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Keep category dropdown synced with URL
  useEffect(() => {
    setCategory(selectedCategory);
  }, [selectedCategory]);

  // Fetch products and apply filters
  useEffect(() => {
    let cancelled = false;

    const getProducts = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch all public products
        const response = await API.get("/products");

        const data = response.data;
        const allProducts = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
          ? data.products
          : [];

        // Apply filters on frontend
        let filtered = [...allProducts];

        // CATEGORY FILTER
        if (category.trim()) {
          filtered = filtered.filter((product) => {
            const productCategory = String(
              product.category || ""
            )
              .trim()
              .toLowerCase();

            return (
              productCategory === category.trim().toLowerCase()
            );
          });
        }

        // SEARCH FILTER
        if (search.trim()) {
          const searchText = search.trim().toLowerCase();

          filtered = filtered.filter((product) => {
            return (
              String(product.name || "")
                .toLowerCase()
                .includes(searchText) ||
              String(product.description || "")
                .toLowerCase()
                .includes(searchText) ||
              String(product.category || "")
                .toLowerCase()
                .includes(searchText)
            );
          });
        }

        // MIN PRICE
        if (minPrice !== "") {
          filtered = filtered.filter(
            (product) => Number(product.price) >= Number(minPrice)
          );
        }

        // MAX PRICE
        if (maxPrice !== "") {
          filtered = filtered.filter(
            (product) => Number(product.price) <= Number(maxPrice)
          );
        }

        // STOCK FILTER
        if (stock === "available") {
          filtered = filtered.filter(
            (product) => Number(product.stock) > 0
          );
        } else if (stock === "out") {
          filtered = filtered.filter(
            (product) => Number(product.stock) <= 0
          );
        }

        // SORT FILTER
        if (sort === "price-low") {
          filtered.sort(
            (a, b) => Number(a.price) - Number(b.price)
          );
        } else if (sort === "price-high") {
          filtered.sort(
            (a, b) => Number(b.price) - Number(a.price)
          );
        } else if (sort === "name-asc") {
          filtered.sort((a, b) =>
            String(a.name || "").localeCompare(String(b.name || ""))
          );
        } else if (sort === "name-desc") {
          filtered.sort((a, b) =>
            String(b.name || "").localeCompare(String(a.name || ""))
          );
        } else if (sort === "newest") {
          filtered.sort(
            (a, b) =>
              new Date(b.createdAt || 0) -
              new Date(a.createdAt || 0)
          );
        } else if (sort === "oldest") {
          filtered.sort(
            (a, b) =>
              new Date(a.createdAt || 0) -
              new Date(b.createdAt || 0)
          );
        }

        console.log("Selected category:", category);
        console.log(
          "Available categories:",
          allProducts.map((p) => p.category)
        );

        if (!cancelled) {
          setProducts(filtered);
        }
      } catch (err) {
        console.error("Product Error:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Failed to load products"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    getProducts();

    return () => {
      cancelled = true;
    };
  }, [category, search, minPrice, maxPrice, stock, sort]);

  // Update category and URL together
  const handleCategoryChange = (value) => {
    setCategory(value);

    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set("category", value);
    } else {
      params.delete("category");
    }

    setSearchParams(params);
  };

  // Add to Cart: open product details
  const addToCart = (productId) => {
    navigate(`/products/${productId}`);
  };

  // Delete product (admin)
  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/admin/products/${id}`, {
        withCredentials: true,
      });

      alert("Product deleted successfully");

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.message ||
          "Failed to delete product"
      );
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setStock("");
    setSort("");
    setCategory("");
    setSearchParams({});
  };

  // Product image
  const getImage = (product) => {
    const image = Array.isArray(product.images)
      ? product.images[0]
      : product.image;

    if (!image) {
      return "https://placehold.co/400x300?text=No+Image";
    }

    if (String(image).startsWith("http")) {
      return image;
    }

    return `http://localhost:5000/upload/${image}`;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* HEADER */}
      <header className="bg-white px-6 py-4 shadow-md md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-sky-500">
              ShopCart
            </h1>
            <p className="text-xs text-gray-500">Products</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate("/")}
              className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-100"
            >
              Home
            </button>

            <button
              onClick={() => navigate("/cart")}
              className="rounded-lg bg-sky-500 px-4 py-2 text-white hover:bg-sky-600"
            >
              🛒 Cart
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        {/* HEADING */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">
              {category || "All Products"}
            </h2>

            <p className="mt-1 text-gray-500">
              Browse ShopCart products by category
            </p>
          </div>

          <div className="rounded-lg bg-white px-5 py-3 shadow-sm">
            <p className="text-sm text-gray-500">
              Products Found
            </p>
            <p className="text-2xl font-bold text-sky-500">
              {products.length}
            </p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="mb-8 rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              Filter Products
            </h3>

            <button
              onClick={resetFilters}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Reset Filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <input
              type="text"
              placeholder="🔎 Search product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400"
            />

            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="">All Categories</option>
              <option value="Shoes">Shoes</option>
              <option value="Clothes">Clothes</option>
              <option value="Electronics">Electronics</option>
              <option value="Accessories">Accessories</option>
              <option value="Beauty">Beauty</option>
              <option value="Food">Food</option>
            </select>

            <input
              type="number"
              min="0"
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400"
            />

            <input
              type="number"
              min="0"
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400"
            />

            <select
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="">All Stock</option>
              <option value="available">Available</option>
              <option value="out">Out of Stock</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="">Sort By</option>
              <option value="price-low">Price: Low → High</option>
              <option value="price-high">Price: High → Low</option>
              <option value="name-asc">Name: A → Z</option>
              <option value="name-desc">Name: Z → A</option>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-10 text-center">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-sky-500" />
            <p className="mt-3 text-gray-500">
              Loading products...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl bg-red-100 p-5 text-center text-red-600">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* NO PRODUCTS */}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-xl bg-white p-12 text-center shadow-sm">
            <div className="mb-4 text-6xl">📦</div>
            <h3 className="text-xl font-semibold text-gray-700">
              No Products Found
            </h3>
            <p className="mt-2 text-gray-500">
              No products match this category or your filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-sky-500 px-5 py-2 text-white hover:bg-sky-600"
            >
              View All Products
            </button>
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <div
                key={product._id}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:shadow-xl"
              >
                <div className="relative bg-gray-100">
                  <img
                    src={getImage(product)}
                    alt={product.name}
                    className="h-56 w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/400x300?text=No+Image";
                    }}
                  />

                  <div className="absolute left-3 top-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${
                        product.stock > 0
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    >
                      {product.stock > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  <div className="absolute right-3 top-3">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-700 shadow">
                      {product.category || "General"}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="truncate text-lg font-bold text-gray-800">
                    {product.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-[40px] text-sm text-gray-500">
                    {product.description || "No description available"}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Price</p>
                      <p className="text-2xl font-bold text-sky-600">
                        ₹{product.price}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-400">Stock</p>
                      <p
                        className={
                          product.stock > 0
                            ? "font-semibold text-green-600"
                            : "font-semibold text-red-600"
                        }
                      >
                        {product.stock > 0
                          ? `${product.stock} units`
                          : "0 units"}
                      </p>
                    </div>
                  </div>

                  <div className="my-4 border-t border-gray-100" />

                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() =>
                        navigate(`/products/${product._id}`)
                      }
                      className="rounded-lg bg-gray-100 py-2 font-medium text-gray-700 transition hover:bg-gray-200"
                    >
                      👁 View Product
                    </button>

                    <button
                      disabled={Number(product.stock) <= 0}
                      onClick={() => addToCart(product._id)}
                      className="rounded-lg bg-sky-500 py-2 font-medium text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
                    >
                      🛒 Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Products;
