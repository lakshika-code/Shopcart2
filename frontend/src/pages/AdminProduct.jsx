
import React, { useEffect, useState } from "react";
import API from "../service/API";
import { useNavigate } from "react-router-dom";

function AdminProduct() {

  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
  });

  const [images, setImages] = useState([]);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =========================================
  // GET PRODUCTS
  // =========================================

  const getProducts = async () => {
    try {

      setFetching(true);

      const response = await API.get("/products");

      console.log("Products:", response.data);

      setProducts(
        response.data.products || response.data || []
      );

    } catch (error) {

      console.log("Get products error:", error);

      setError(
        error.response?.data?.message ||
        "Unable to load products"
      );

    } finally {

      setFetching(false);

    }
  };


  // =========================================
  // LOAD PRODUCTS
  // =========================================

  useEffect(() => {
    getProducts();
  }, []);


  // =========================================
  // HANDLE INPUT
  // =========================================

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };


  // =========================================
  // HANDLE IMAGES
  // =========================================

  const handleImages = (e) => {

    const files = Array.from(e.target.files);

    if (files.length > 5) {

      setError("You can upload maximum 5 images");

      return;
    }

    setImages(files);

    setError("");
  };


  // =========================================
  // ADD PRODUCT
  // =========================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.name) {
      setError("Product name is required");
      return;
    }

    if (!formData.price) {
      setError("Product price is required");
      return;
    }

    if (!formData.category) {
      setError("Category is required");
      return;
    }

    if (!formData.stock) {
      setError("Stock is required");
      return;
    }

    if (images.length === 0) {
      setError("Please select at least one image");
      return;
    }

    try {

      setLoading(true);

      const data = new FormData();

      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("price", formData.price);
      data.append("category", formData.category);
      data.append("stock", formData.stock);

      images.forEach((image) => {
        data.append("images", image);
      });


      const response = await API.post(
        "/admin/products",
        data,
        {
          withCredentials: true,

          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );


      console.log("Add product:", response.data);

      setMessage("Product added successfully");


      // Reset form

      setFormData({
        name: "",
        description: "",
        price: "",
        category: "",
        stock: "",
      });

      setImages([]);


      // Reset file input

      document.getElementById("productImages").value = "";


      // Refresh products

      getProducts();

    } catch (error) {

      console.log("Add product error:", error);

      setError(
        error.response?.data?.message ||
        "Unable to add product"
      );

    } finally {

      setLoading(false);

    }
  };


  // =========================================
  // DELETE PRODUCT
  // =========================================

  const deleteProduct = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) {
      return;
    }

    try {

      await API.delete(
        `/admin/products/${id}`,
        {
          withCredentials: true,
        }
      );

      setMessage("Product deleted successfully");

      getProducts();

    } catch (error) {

      console.log("Delete error:", error);

      setError(
        error.response?.data?.message ||
        "Unable to delete product"
      );
    }
  };


  // =========================================
  // EDIT PRODUCT
  // =========================================

  const editProduct = (id) => {

    navigate(`/admin/products/edit/${id}`);

  };


  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <div className="max-w-7xl mx-auto">

        <div className="flex justify-between items-center mb-8">

          <div>

            <h1 className="text-3xl font-bold text-gray-800">
              ShopCart Admin
            </h1>

            <p className="text-gray-500 mt-1">
              Manage your products
            </p>

          </div>

          <button
            onClick={() => navigate("/admin")}
            className="bg-gray-800 text-white px-5 py-2 rounded-lg hover:bg-gray-700"
          >
            Dashboard
          </button>

        </div>


        {/* ================================= */}
        {/* MESSAGES */}
        {/* ================================= */}

        {message && (

          <div className="mb-5 bg-green-100 text-green-700 px-4 py-3 rounded-lg">
            {message}
          </div>

        )}


        {error && (

          <div className="mb-5 bg-red-100 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>

        )}


        {/* ================================= */}
        {/* ADD PRODUCT FORM */}
        {/* ================================= */}

        <div className="bg-white rounded-xl shadow-md p-6 mb-10">

          <h2 className="text-2xl font-semibold mb-6">
            Add New Product
          </h2>


          <form onSubmit={handleSubmit}>

            <div className="grid md:grid-cols-2 gap-5">


              {/* NAME */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Product Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>


              {/* PRICE */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Price
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>


              {/* CATEGORY */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Category
                </label>

                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g. Clothes"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>


              {/* STOCK */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Stock
                </label>

                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="Enter stock"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>


              {/* DESCRIPTION */}

              <div className="md:col-span-2">

                <label className="block text-sm font-medium mb-2">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter product description"
                  rows="4"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>


              {/* IMAGES */}

              <div className="md:col-span-2">

                <label className="block text-sm font-medium mb-2">
                  Product Images
                </label>

                <input
                  id="productImages"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImages}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <p className="text-sm text-gray-500 mt-2">
                  Maximum 5 images
                </p>


                {/* SELECTED IMAGES */}

                {images.length > 0 && (

                  <div className="flex gap-3 mt-4 flex-wrap">

                    {images.map((image, index) => (

                      <div
                        key={index}
                        className="border rounded-lg p-2"
                      >

                        <img
                          src={URL.createObjectURL(image)}
                          alt={`preview ${index}`}
                          className="w-24 h-24 object-cover rounded"
                        />

                      </div>

                    ))}

                  </div>

                )}

              </div>

            </div>


            {/* SUBMIT */}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 bg-blue-600 text-white px-7 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >

              {loading
                ? "Adding Product..."
                : "Add Product"
              }

            </button>

          </form>

        </div>


        {/* ================================= */}
        {/* PRODUCT LIST */}
        {/* ================================= */}

        <div className="bg-white rounded-xl shadow-md p-6">

          <div className="flex justify-between items-center mb-6">

            <h2 className="text-2xl font-semibold">
              All Products
            </h2>

            <span className="text-gray-500">
              Total: {products.length}
            </span>

          </div>


          {fetching ? (

            <p className="text-center py-10 text-gray-500">
              Loading products...
            </p>

          ) : products.length === 0 ? (

            <p className="text-center py-10 text-gray-500">
              No products found
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="border-b text-left">

                    <th className="p-4">
                      Image
                    </th>

                    <th className="p-4">
                      Name
                    </th>

                    <th className="p-4">
                      Category
                    </th>

                    <th className="p-4">
                      Price
                    </th>

                    <th className="p-4">
                      Stock
                    </th>

                    <th className="p-4">
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {products.map((product) => (

                    <tr
                      key={product._id}
                      className="border-b hover:bg-gray-50"
                    >


                      {/* IMAGE */}

                      <td className="p-4">

                        {product.images &&
                        product.images.length > 0 ? (

                          <img
                            src={`http://localhost:5000/uploads/${product.images[0]}`}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://via.placeholder.com/100";
                            }}
                          />

                        ) : (

                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center text-xs">
                            No Image
                          </div>

                        )}

                      </td>


                      {/* NAME */}

                      <td className="p-4 font-medium">
                        {product.name}
                      </td>


                      {/* CATEGORY */}

                      <td className="p-4">
                        {product.category}
                      </td>


                      {/* PRICE */}

                      <td className="p-4">
                        ₹{product.price}
                      </td>


                      {/* STOCK */}

                      <td className="p-4">

                        <span
                          className={
                            product.stock > 0
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {product.stock}
                        </span>

                      </td>


                      {/* ACTIONS */}

                      <td className="p-4">

                        <div className="flex gap-2">
                          <button

                          onClick={() => navigate(`/admin/edit-product/${product._id}`)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                >
                            Edit
                           </button>

                          


                          <button
                            onClick={() =>
                              deleteProduct(product._id)
                            }
                            className="bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700"
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default AdminProduct;
