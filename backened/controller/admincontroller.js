const Product = require("../models/product");
const User = require("../models/user");
const Order = require("../models/order");

const getDashboardStats = async (req, res) => {
    try {

        // Total products
        const totalProducts = await Product.countDocuments();

        // Total users
        const totalUsers = await User.countDocuments();

        // Total orders
        const totalOrders = await Order.countDocuments();

        // Total sales
        const sales = await Order.aggregate([
            {
                $match: {
                    orderStatus: { $ne: "cancelled" }
                }
            },
            {
                $group: {
                    _id: null,
                    totalSales: {
                        $sum: "$totalAmount"
                    }
                }
            }
        ]);

        const totalSales =
            sales.length > 0
                ? sales[0].totalSales
                : 0;

        res.status(200).json({
            success: true,
            totalProducts,
            totalUsers,
            totalOrders,
            totalSales
        });

    } catch (error) {

        console.log("Dashboard Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load Dashboard data",
            error:error.message
        });
    }
};

module.exports = {
    getDashboardStats
};