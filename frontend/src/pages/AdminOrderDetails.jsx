import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../service/API";

function AdminOrderDetails() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrderDetails();
  }, [id]);

  const getOrderDetails = async () => {

    try {

      const response = await API.get(
        `/orders/admin/${id}`,
        {
          withCredentials: true,
        }
      );

      setOrder(response.data.order);

    } catch (error) {

      console.error(
        "ORDER DETAILS ERROR:",
        error
      );

    } finally {

      setLoading(false);
    }
  };


  if (loading) {

    return (
      <div className="p-6 text-center">
        Loading order details...
      </div>
    );

  }


  if (!order) {

    return (
      <div className="p-6">

        <h2 className="text-2xl font-bold">
          Order not found
        </h2>

        <button
          onClick={() =>
            navigate("/admin/orders")
          }
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
        >
          Back to Orders
        </button>

      </div>
    );

  }


  return (

    <div className="min-h-screen bg-gray-100 p-6">

      {/* BACK */}

      <button
        onClick={() =>
          navigate("/admin/orders")
        }
        className="mb-6 bg-gray-700 text-white px-5 py-2 rounded"
      >
        ← Back to Orders
      </button>


      {/* HEADER */}

      <div className="bg-white rounded-lg shadow p-6 mb-6">

        <div className="flex justify-between items-center">

          <div>

            <h1 className="text-3xl font-bold">
              Order Details
            </h1>

            <p className="text-gray-500 mt-2">
              Order ID: #{order._id}
            </p>

          </div>


          <span className="px-4 py-2 rounded-full bg-yellow-100 text-yellow-700 font-semibold">

            {order.orderStatus || "placed"}

          </span>

        </div>

      </div>


      {/* CUSTOMER + SHIPPING */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">


        {/* CUSTOMER */}

        <div className="bg-white rounded-lg shadow p-6">

          <h2 className="text-xl font-bold mb-4">
            Customer Information
          </h2>

          <p className="mb-2">

            <strong>Name:</strong>{" "}

            {order.user?.name ||
              order.shippingAddress?.fullName}

          </p>


          <p className="mb-2">

            <strong>Email:</strong>{" "}

            {order.user?.email || "N/A"}

          </p>


          <p className="mb-2">

            <strong>Phone:</strong>{" "}

            {order.shippingAddress?.phone}

          </p>

        </div>


        {/* SHIPPING */}

        <div className="bg-white rounded-lg shadow p-6">

          <h2 className="text-xl font-bold mb-4">
            Shipping Address
          </h2>

          <p>
            {order.shippingAddress?.fullName}
          </p>

          <p>
            {order.shippingAddress?.address}
          </p>

          <p>
            {order.shippingAddress?.city},{" "}
            {order.shippingAddress?.state}
          </p>

          <p>
            PIN: {order.shippingAddress?.pincode}
          </p>

        </div>

      </div>


      {/* PRODUCTS */}

      <div className="bg-white rounded-lg shadow p-6 mb-6">

        <h2 className="text-xl font-bold mb-5">
          Ordered Products
        </h2>


        <div className="overflow-x-auto">

          <table className="w-full">

            <thead>

              <tr className="bg-gray-100">

                <th className="p-4 text-left">
                  Product
                </th>

                <th className="p-4">
                  Price
                </th>

                <th className="p-4">
                  Quantity
                </th>

                <th className="p-4">
                  Total
                </th>

              </tr>

            </thead>


            <tbody>

              {order.items?.map(
                (item, index) => {

                  const image =
                    item.image ||
                    item.product?.images?.[0] ||
                    item.product?.image;


                  return (

                    <tr
                      key={index}
                      className="border-b"
                    >

                      {/* PRODUCT */}

                      <td className="p-4">

                        <div className="flex items-center gap-4">

                          {image ? (

                            <img
                              src={`http://localhost:5000/upload/${image}`}
                              alt={item.name}
                              className="w-16 h-16 object-cover rounded"
                            />

                          ) : (

                            <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">

                              No Image

                            </div>

                          )}


                          <div>

                            <p className="font-semibold">
                              {item.name}
                            </p>

                            <p className="text-gray-500 text-sm">
                              Category:{" "}
                              {item.product?.category ||
                                "N/A"}
                            </p>

                          </div>

                        </div>

                      </td>


                      {/* PRICE */}

                      <td className="p-4 text-center">

                        ₹{item.price}

                      </td>


                      {/* QUANTITY */}

                      <td className="p-4 text-center">

                        {item.quantity}

                      </td>


                      {/* TOTAL */}

                      <td className="p-4 text-center font-semibold">

                        ₹
                        {item.price *
                          item.quantity}

                      </td>

                    </tr>

                  );

                }
              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* PAYMENT */}

      <div className="bg-white rounded-lg shadow p-6">

        <h2 className="text-xl font-bold mb-5">
          Order Summary
        </h2>


        <div className="flex justify-between mb-3">

          <span>
            Payment Method
          </span>

          <strong>
            {order.paymentMethod}
          </strong>

        </div>


        <div className="flex justify-between mb-3">

          <span>
            Payment Status
          </span>

          <strong>
            {order.paymentStatus}
          </strong>

        </div>


        <div className="border-t pt-4 mt-4 flex justify-between">

          <span className="text-xl font-bold">
            Total Amount
          </span>

          <span className="text-xl font-bold">
            ₹{order.totalAmount}
          </span>

        </div>

      </div>

    </div>

  );
}

export default AdminOrderDetails;