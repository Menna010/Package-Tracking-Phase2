
const orderService = require("../services/orderService");

// Feature 4: Create an order
const createOrder = async (req, res) => {
    try {
        const customerId = req.user.userId;

        const order = await orderService.createOrder(
            customerId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Order created successfully.",
            data: order
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create order."
        });
    }
};

// Feature 5: Get customer's orders
const getMyOrders = async (req, res) => {
    try {
        const customerId = req.user.userId;

        const orders = await orderService.getMyOrders(customerId);

        return res.status(200).json({
            success: true,
            message: "Orders retrieved successfully.",
            count: orders.length,
            data: orders
        });

    } catch (error) {
        console.error("Get orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve orders."
        });
    }
};

// Feature 6A: Get order details
const getOrderById = async (req, res) => {
    try {
        const orderId = req.params.orderId;
        const customerId = req.user.userId;

        const order = await orderService.getOrderDetails(
            orderId,
            customerId
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order details retrieved successfully.",
            data: order
        });

    } catch (error) {
        console.error("Get order details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve order details."
        });
    }
};

// Feature 6B: Cancel pending order
const cancelOrder = async (req, res) => {
    try {
        const orderId = req.params.orderId;
        const customerId = req.user.userId;

        const result = await orderService.cancelOrder(
            orderId,
            customerId
        );

        if (result.outcome === "NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (result.outcome === "NOT_CANCELLABLE") {
            return res.status(409).json({
                success: false,
                message: "Only pending orders can be cancelled.",
                currentStatus: result.currentStatus
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully.",
            data: result.order
        });

    } catch (error) {
        console.error("Cancel order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel order."
        });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder
};
