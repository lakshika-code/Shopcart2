
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../service/API";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getProduct();
  }, [id]);

  // ================= GET PRODUCT =================

  const getProduct = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/products/${id}`);

      console.log("Product:", response.data);

      const product =
        response.data.product || response.data;

      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        category: product.category || "",
        stock: product.stock || "",
      });

      setExistingImages(product.images || []);
    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.message ||
          "Unable to load product"
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= INPUT CHANGE =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ================= IMAGE CHANGE =================

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    if (selectedFiles.length > 5) {
      alert("You can select maximum 5 images.");
      return;
    }

    setNewImages(selectedFiles);
  };

  // ================= DELETE EXISTING IMAGE =================

  const removeExistingImage = (index) => {
    setExistingImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // ================= SAVE PRODUCT =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const data = new FormData();

      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("price", formData.price);
      data.append("category", formData.category);
      data.append("stock", formData.stock);

      /*
        Existing images that the user kept.
        Backend should read this as existingImages.
      */
      existingImages.forEach((image) => {
        data.append("existingImages", image);
      });

      // New images
      newImages.forEach((image) => {
        data.append("images", image);
      });

      console.log("Updating product...");

      await API.put(
        `/admin/products/${id}`,
        data,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert("Product updated successfully ✅");

      navigate("/admin/products");
    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.message ||
          "Unable to update product"
      );
    } finally {
      setSaving(false);
    }
  };

  // ================= IMAGE URL =================

  const getImageUrl = (image) => {
    if (!image) {
      return "https://via.placeholder.com/300";
    }

    if (image.startsWith("http")) {
      return image;
    }

    return `http://localhost:5000/upload/${image}`;
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl font-semibold">
          Loading product...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6 md:p-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Edit Product
            </h1>

            <p className="text-gray-500 mt-1">
              Update your ShopCart product
            </p>
          </div>

          <button
            onClick={() => navigate("/admin/products")}
            className="text-gray-600 hover:text-black"
          >
            ← Back
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Product Name */}
          <div className="mb-5">

            <label className="block font-semibold mb-2">
              Product Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />

          </div>

          {/* Description */}
          <div className="mb-5">

            <label className="block font-semibold mb-2">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter product description"
              rows="5"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />

          </div>

          {/* Price + Stock */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">

            <div>

              <label className="block font-semibold mb-2">
                Price
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price"
                min="0"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
              />

            </div>

            <div>

              <label className="block font-semibold mb-2">
                Stock
              </label>

              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="Enter stock"
                min="0"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
              />

            </div>

          </div>

          {/* Category */}
          <div className="mb-7">

            <label className="block font-semibold mb-2">
              Category
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">
                Select Category
              </option>

              <option value="Men">
                Men
              </option>

              <option value="Women">
                Women
              </option>

              <option value="Kids">
                Kids
              </option>

              <option value="Electronics">
                Electronics
              </option>

              <option value="Shoes">
                Shoes
              </option>

              <option value="Accessories">
                Accessories
              </option>
            </select>

          </div>

          {/* Existing Images */}
          <div className="mb-7">

            <label className="block font-semibold mb-3">
              Existing Images
            </label>

            {existingImages.length === 0 ? (
              <p className="text-gray-500">
                No existing images
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">

                {existingImages.map((image, index) => (
                  <div
                    key={index}
                    className="relative border rounded-lg overflow-hidden"
                  >

                    <img
                      src={getImageUrl(image)}
                      alt={`Product ${index + 1}`}
                      className="w-full h-28 object-cover"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeExistingImage(index)
                      }
                      className="absolute top-1 right-1 bg-red-500 text-white w-7 h-7 rounded-full"
                    >
                      ×
                    </button>

                  </div>
                ))}

              </div>
            )}

          </div>

          {/* New Images */}
          <div className="mb-7">

            <label className="block font-semibold mb-2">
              Add New Images
            </label>

            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="w-full border border-gray-300 rounded-lg p-3"
            />

            <p className="text-sm text-gray-500 mt-2">
              Select up to 5 new images.
            </p>

          </div>

          {/* New Image Preview */}
          {newImages.length > 0 && (
            <div className="mb-7">

              <h3 className="font-semibold mb-3">
                New Image Preview
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">

                {newImages.map((image, index) => (
                  <div
                    key={index}
                    className="border rounded-lg overflow-hidden"
                  >
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`New ${index + 1}`}
                      className="w-full h-28 object-cover"
                    />
                  </div>
                ))}

              </div>

            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">

            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-3 rounded-lg text-white font-semibold ${
                saving
                  ? "bg-gray-400"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              {saving
                ? "Updating Product..."
                : "Update Product"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/products")}
              className="flex-1 py-3 rounded-lg border border-gray-300 font-semibold hover:bg-gray-100"
            >
              Cancel
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default EditProduct;
