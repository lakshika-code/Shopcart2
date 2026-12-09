
import React, { useState, useEffect } from "react";
import API from "../service/API";
import { useNavigate } from "react-router-dom";

const availableSizes = ["S", "M", "L", "XL", "XXL"];

function AddProduct() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "0",
  });

  const [sizes, setSizes] = useState([
    "S", "M", "L", "XL", "XXL",
  ]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Handle input fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Select or unselect sizes
  const handleSizeChange = (size) => {
    setSizes((previous) =>
      previous.includes(size)
        ? previous.filter((item) => item !== size)
        : [...previous, size].sort(
            (a, b) =>
              availableSizes.indexOf(a) -
              availableSizes.indexOf(b)
          )
    );
  };

  // Select maximum 5 images
  const handleImageChange = (e) => {
    const selected = Array.from(e.target.files || []);

    if (selected.length > 5) {
      alert("Maximum 5 images allowed.");
      e.target.value = "";
      setImages([]);
      return;
    }

    setImages(selected);
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category ||
      form.price === ""
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) ||
        Number(form.price) <= 0) {
      alert("Price must be greater than 0.");
      return;
    }

    if (
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      alert("Stock must be a non-negative whole number.");
      return;
    }

    if (images.length === 0) {
      alert("Please select at least one product image.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("description", form.description.trim());
      formData.append("price", form.price);
      formData.append("category", form.category);
      formData.append("stock", form.stock);
      formData.append("sizes", JSON.stringify(sizes));

      images.forEach((image) => {
        formData.append("images", image);
      });

      const response = await API.post(
        "/admin/products",
        formData,
        {
          withCredentials: true,
        }
      );

      alert(
        response.data?.message ||
        "Product added successfully!"
      );

      setForm({
        name: "",
        description: "",
        price: "",
        category: "",
        stock: "0",
      });

      setSizes([]);
      setImages([]);

      navigate("/admin/products");
    } catch (error) {
      console.error(
        "Add product error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Product upload failed. Check your backend and admin login."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-100 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <div className="mb-6 rounded-2xl bg-white p-6 shadow-lg">
          <h1 className="text-3xl font-extrabold text-gray-800">
            Add New Product
          </h1>
          <p className="mt-2 text-gray-500">
            Add your product details, available sizes and images to ShopCart.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl bg-white p-6 shadow-lg sm:p-8"
        >
          {/* Product name */}
          <div>
            <label className="mb-2 block font-semibold text-gray-700">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block font-semibold text-gray-700">
              Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your product"
              rows={4}
              required
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          {/* Price and stock */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Price (₹) *
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price"
                min="0.01"
                step="0.01"
                required
                className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Stock Quantity *
              </label>
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                step="1"
                required
                className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block font-semibold text-gray-700">
              Category *
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            >
              <option value="">Select Category</option>
              <option value="Shoes">Shoes</option>
              <option value="Clothes">Clothes</option>
              <option value="Electronics">Electronics</option>
              <option value="Beauty">accessories</option>
              {/* <option value="Food">Food</option> */}
            </select>
          </div>

          {/* Sizes */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
            <h2 className="mb-2 text-lg font-bold text-gray-800">
              Available Sizes
            </h2>
            <p className="mb-4 text-sm text-gray-600">
              Select the sizes customers can choose on the product page.
              Unselect all sizes for products that do not need sizes.
            </p>

            <div className="flex flex-wrap gap-3">
              {availableSizes.map((size) => {
                const selected = sizes.includes(size);

                return (
                  <label
                    key={size}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 px-4 py-3 font-semibold transition ${
                      selected
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-indigo-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => handleSizeChange(size)}
                      className="h-4 w-4 accent-indigo-600"
                    />
                    {size}
                  </label>
                );
              })}
            </div>

            <p className="mt-4 text-sm text-gray-600">
              Selected:{" "}
              <span className="font-bold text-indigo-700">
                {sizes.length ? sizes.join(", ") : "No sizes"}
              </span>
            </p>
          </div>

          {/* Image upload */}
          <div>
            <label className="mb-2 block font-semibold text-gray-700">
              Product Images * (Maximum 5)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              required
              className="w-full rounded-xl border border-gray-300 p-3 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-100 file:px-4 file:py-2 file:font-semibold file:text-indigo-700"
            />
            <p className="mt-2 text-sm text-gray-500">
              Choose at least one image.
            </p>
          </div>

          {/* Image previews */}
          {images.length > 0 && (
            <div>
              <h3 className="mb-3 font-semibold text-gray-700">
                Image Preview ({images.length}/5)
              </h3>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {images.map((image, index) => (
                  <div
                    key={`${image.name}-${index}`}
                    className="overflow-hidden rounded-xl border bg-gray-50"
                  >
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Product ${index + 1}`}
                      className="h-36 w-full object-cover"
                    />
                    <p className="truncate p-2 text-xs text-gray-600">
                      {image.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-indigo-600 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {loading ? "Uploading Product..." : "Add Product"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/products")}
              disabled={loading}
              className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
