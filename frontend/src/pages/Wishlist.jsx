import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../service/API";

const Wishlist = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  // Get wishlist
  const getWishlist = async () => {
    try {
      setError("");

      const response = await API.get("/wishlist", {
        withCredentials: true,
      });

      const wishlistProducts = response.data.products || [];

      setProducts(wishlistProducts);
    } catch (error) {
      console.error(
        "Get wishlist error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load wishlist."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getWishlist();
  }, []);

  // Remove product
  const removeProduct = async (productId) => {
    try {
      setRemovingId(productId);

      await API.delete(`/wishlist/${productId}`, {
        withCredentials: true,
      });

      setProducts((previous) =>
        previous.filter(
          (product) => product._id !== productId
        )
      );
    } catch (error) {
      console.error(
        "Remove wishlist error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Unable to remove product."
      );
    } finally {
      setRemovingId(null);
    }
  };

  // Clear wishlist
  const clearWishlist = async () => {
    if (products.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear your wishlist?"
    );

    if (!confirmed) return;

    try {
      await API.delete("/wishlist/clear", {
        withCredentials: true,
      });

      setProducts([]);
    } catch (error) {
      console.error(
        "Clear wishlist error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Unable to clear wishlist."
      );
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-lg font-semibold text-indigo-600">
          Loading Wishlist...
        </p>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="mx-auto max-w-5xl p-8 text-center">
        <h2 className="mb-4 text-xl font-bold text-red-600">
          {error}
        </h2>

        <button
          onClick={getWishlist}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Empty wishlist
  if (products.length === 0) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 text-7xl">❤️</div>

        <h1 className="mb-3 text-3xl font-bold text-gray-800">
          My Wishlist
        </h1>

        <p className="mb-6 text-gray-500">
          Your wishlist is empty. Add your favorite products!
        </p>

        <button
          onClick={() => navigate("/products")}
          className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Explore Products
        </button>
      </div>
    );
  }

  // Wishlist products
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              My Wishlist ❤️
            </h1>

            <p className="mt-2 text-gray-500">
              {products.length} saved product(s)
            </p>
          </div>

          <button
            onClick={clearWishlist}
            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
          >
            Clear Wishlist
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => {
            const image =
              product.images?.[0] || product.image;

            const imageUrl = image
              ? image.startsWith("http")
                ? image
                : `http://localhost:5000/upload/${image}`
              : null;

            return (
              <div
                key={product._id}
                className="overflow-hidden rounded-xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
              >
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/product/${product._id}`)
                  }
                  className="block w-full"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-56 w-full object-contain p-4"
                    />
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-gray-100 text-gray-400">
                      No image available
                    </div>
                  )}
                </button>

                <div className="p-5">
                  <h2 className="mb-2 truncate text-lg font-bold text-gray-800">
                    {product.name}
                  </h2>

                  <p className="mb-4 text-xl font-bold text-indigo-600">
                    ₹{product.price}
                  </p>

                  <div className="flex gap-3">
                    <button
                      onClick={() =>
                        removeProduct(product._id)
                      }
                      disabled={removingId === product._id}
                      className="flex-1 rounded-lg border border-red-500 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {removingId === product._id
                        ? "Removing..."
                        : "Remove"}
                    </button>

                    <button
                      onClick={() =>
                        navigate(`/product/${product._id}`)
                      }
                      className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      View Product
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;