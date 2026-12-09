import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../service/API";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // GET PRODUCT DETAILS
  useEffect(() => {
    let cancelled = false;

    const getProduct = async () => {
      try {
        setLoading(true);
        setProduct(null);

        const response = await API.get(`/products/${id}`);
        const data = response.data.product || response.data;

        if (!cancelled) {
          setProduct(data);
          setActiveImage(0);
          setQuantity(1);
          setSelectedSize("");
        }
      } catch (error) {
        console.error(
          "Product error:",
          error.response?.data || error.message
        );

        if (!cancelled) {
          setProduct(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    getProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // GET IMAGE URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (typeof image === "object") {
      image = image.url || image.filename || image.path || "";
    }

    if (typeof image !== "string" || !image) return "";
    if (image.startsWith("http")) return image;

    if (image.startsWith("/")) {
      return `http://localhost:5000${image}`;
    }

    return `http://localhost:5000/upload/${image}`;
  };

  // PRODUCT SIZES
  const sizes = Array.isArray(product?.sizes)
    ? product.sizes
        .map((size) =>
          typeof size === "object"
            ? size.value || size.name || size.size
            : size
        )
        .filter(Boolean)
        .map(String)
    : [];

  const requiresSizes = sizes.length > 0;
  const stock = Number(product?.stock || 0);
  const outOfStock = stock <= 0;

  // VALIDATE PRODUCT
  const validateProduct = () => {
    if (!product?._id) {
      alert("Product not found.");
      return false;
    }

    if (outOfStock) {
      alert("This product is out of stock.");
      return false;
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      Number(quantity) > stock
    ) {
      alert("Please select an available quantity.");
      return false;
    }

    if (requiresSizes && !selectedSize) {
      alert("Please select a size first.");
      return false;
    }

    return true;
  };

  // ADD TO CART
  const handleAddToCart = async () => {
    if (adding || !validateProduct()) return;

    try {
      setAdding(true);

      await API.post(
        "/cart/add",
        {
          productId: product._id,
          quantity: Number(quantity),
          ...(requiresSizes ? { size: selectedSize } : {}),
        },
        { withCredentials: true }
      );

      alert("Product added to cart!");
      navigate("/cart");
    } catch (error) {
      console.error(
        "Add to cart error:",
        error.response?.data || error.message
      );

      if (error.response?.status === 401) {
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Product could not be added to cart."
        );
      }
    } finally {
      setAdding(false);
    }
  };

  // BUY NOW
  const handleBuyNow = async () => {
    if (adding || !validateProduct()) return;

    try {
      setAdding(true);

      await API.post(
        "/cart/add",
        {
          productId: product._id,
          quantity: Number(quantity),
          ...(requiresSizes ? { size: selectedSize } : {}),
        },
        { withCredentials: true }
      );

      navigate("/checkout");
    } catch (error) {
      console.error(
        "Buy now error:",
        error.response?.data || error.message
      );

      if (error.response?.status === 401) {
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Unable to proceed to checkout."
        );
      }
    } finally {
      setAdding(false);
    }
  };

  // ADD TO WISHLIST
  // IMPORTANT: Your current backend route is router.post("/")
  // Therefore, use POST /wishlist, NOT POST /wishlist/add.
  const handleWishlist = async () => {
    if (wishlistLoading || !product?._id) return;

    try {
      setWishlistLoading(true);

      const response = await API.post(
        "/wishlist",
        { productId: product._id },
        { withCredentials: true }
      );

      alert(
        response.data.message ||
          "Product added to wishlist ❤️"
      );
    } catch (error) {
      console.error(
        "Wishlist request failed:",
        error.response?.status,
        error.response?.data || error.message
      );

      if (error.response?.status === 401) {
        alert("Please login to use your wishlist.");
        navigate("/login");
        return;
      }

      alert(
        error.response?.data?.message ||
          "Unable to add product to wishlist."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-gray-600">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-6">
        <h2 className="text-3xl font-bold text-gray-800">
          Product Not Found
        </h2>

        <p className="mt-3 text-gray-500">
          This product may have been removed.
        </p>

        <button
          type="button"
          onClick={() => navigate("/products")}
          className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  // PRODUCT IMAGES
  const images = Array.isArray(product.images)
    ? product.images.filter(Boolean)
    : product.image
      ? [product.image]
      : [];

  const currentImage = images[activeImage];

  // MAIN UI
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <button type="button" onClick={() => navigate("/")}>
            Home
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => navigate("/products")}
          >
            Products
          </button>
          <span>/</span>
          <span className="font-medium text-gray-800">
            {product.name}
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
            {/* IMAGE GALLERY */}
            <div>
              <div className="relative flex h-[320px] items-center justify-center overflow-hidden rounded-2xl bg-gray-50 sm:h-[450px]">
                <span
                  className={`absolute left-4 top-4 z-10 rounded-full px-4 py-2 text-xs font-bold ${
                    outOfStock
                      ? "bg-red-100 text-red-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {outOfStock ? "Out of Stock" : "In Stock"}
                </span>

                {currentImage ? (
                  <img
                    src={getImageUrl(currentImage)}
                    alt={product.name}
                    className="h-full w-full object-contain p-5 sm:p-8"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "https://placehold.co/400x400?text=No+Image";
                    }}
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <span className="text-7xl">📦</span>
                    <p className="mt-3">No product image</p>
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                        activeImage === index
                          ? "border-blue-600"
                          : "border-gray-200"
                      }`}
                    >
                      <img
                        src={getImageUrl(image)}
                        alt={`${product.name} ${index + 1}`}
                        className="h-full w-full object-contain p-2"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  ["🚚", "Easy Delivery", "bg-blue-50"],
                  ["↩️", "Easy Returns", "bg-green-50"],
                  ["🔒", "Secure Checkout", "bg-purple-50"],
                ].map(([icon, label, color]) => (
                  <div
                    key={label}
                    className={`${color} rounded-xl p-3 text-center`}
                  >
                    <div className="text-xl">{icon}</div>
                    <p className="mt-1 text-xs font-semibold">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="flex flex-col">
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                {product.category || "ShopCart Collection"}
              </p>

              <h1 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-4 flex items-center gap-2 text-sm">
                <span className="text-lg text-amber-500">★★★★★</span>
                <span className="text-gray-500">Product details</span>
              </div>

              <div className="mt-6 border-b border-gray-100 pb-6">
                <span className="text-4xl font-bold text-green-600">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </span>
                <p className="mt-2 text-sm text-gray-500">
                  Inclusive of applicable taxes
                </p>
              </div>

              <div className="mt-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Product Description
                </h2>
                <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">
                  {product.description ||
                    "No description available for this product."}
                </p>
              </div>

              <div className="mt-6 space-y-3 rounded-xl bg-gray-50 p-4">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Category</span>
                  <span className="text-right font-semibold">
                    {product.category || "General"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Availability</span>
                  <span
                    className={`font-semibold ${
                      outOfStock ? "text-red-600" : "text-green-600"
                    }`}
                  >
                    {outOfStock
                      ? "Currently unavailable"
                      : `${stock} available`}
                  </span>
                </div>
              </div>

              {/* SIZE SELECTION */}
              {requiresSizes && (
                <div className="mt-6">
                  <p className="mb-3 text-lg font-bold text-gray-900">
                    Select Size:{" "}
                    <span className="text-blue-600">
                      {selectedSize || "Please choose a size"}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {sizes.map((size, index) => (
                      <button
                        key={`${size}-${index}`}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={selectedSize === size}
                        className={`min-w-14 rounded-xl border-2 px-5 py-3 font-bold transition ${
                          selectedSize === size
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-300 bg-white text-gray-800 hover:border-blue-500"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* QUANTITY */}
              <div className="mt-6">
                <p className="mb-3 text-sm font-semibold">Quantity</p>

                <div className="inline-flex overflow-hidden rounded-xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.max(1, q - 1))
                    }
                    disabled={quantity <= 1}
                    className="h-12 w-12 text-xl hover:bg-gray-100 disabled:opacity-40"
                  >
                    −
                  </button>

                  <span className="w-14 self-center text-center font-semibold">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(stock, q + 1))
                    }
                    disabled={outOfStock || quantity >= stock}
                    className="h-12 w-12 text-xl hover:bg-gray-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={outOfStock || adding}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white hover:bg-blue-700 disabled:bg-gray-400"
                >
                  🛒 {adding ? "Adding..." : "Add to Cart"}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={outOfStock || adding}
                  className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-4 font-bold text-white hover:bg-orange-600 disabled:bg-gray-400"
                >
                  ⚡ {adding ? "Please wait..." : "Buy Now"}
                </button>

                <button
                  type="button"
                  onClick={handleWishlist}
                  disabled={wishlistLoading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-4 font-bold transition hover:border-red-400 hover:text-red-500 disabled:opacity-50 sm:col-span-2"
                >
                  ❤️{" "}
                  {wishlistLoading
                    ? "Adding..."
                    : "Add to Wishlist"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate("/wishlist")}
                className="mt-4 font-semibold text-pink-600 hover:underline"
              >
                View My Wishlist ❤️
              </button>

              <p className="mt-4 text-center text-xs text-gray-500">
                Shop with confidence at ShopCart.
              </p>
            </div>
          </div>
        </div>

        {/* SHOP BENEFITS */}
        <section className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Why shop with ShopCart?
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <span className="text-3xl">📦</span>
              <h3 className="mt-3 font-bold">Quality Products</h3>
              <p className="mt-2 text-sm text-gray-500">
                Explore products with clear details and pricing.
              </p>
            </div>

            <div>
              <span className="text-3xl">🛍️</span>
              <h3 className="mt-3 font-bold">Easy Shopping</h3>
              <p className="mt-2 text-sm text-gray-500">
                Add your favourite products to your shopping cart.
              </p>
            </div>

            <div>
              <span className="text-3xl">🔐</span>
              <h3 className="mt-3 font-bold">Secure Account</h3>
              <p className="mt-2 text-sm text-gray-500">
                Sign in to access your account and shopping features.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="font-semibold text-blue-600 hover:underline"
          >
            ← Continue Shopping
          </button>
        </div>
      </main>
    </div>
  );
}

export default ProductDetails;