const adminOrderService = require("../services/adminOrderService");

const VALID_STATUSES = [
    "PENDING",
    "PICKED_UP",
    "IN_TRANSIT",
    "DELIVERED",
    "CANCELLED"
];

const getAllOrders = async (req, res, next) => {
    try {
        const orders = await adminOrderService.getAllOrders();

        return res.status(200).json({
            success: true,
            message: "All orders retrieved successfully.",
            count: orders.length,
            data: orders
        });
    } catch (error) {
        console.error("Admin get orders error:", error);
        return next(error);
    }
};

const updateOrderStatus = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const status = req.body?.status;

        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status.",
                allowedStatuses: VALID_STATUSES
            });
        }

        const result = await adminOrderService.updateOrderStatus(
            orderId,
            status,
            req.user.userId
        );

        if (result.outcome === "NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: result.outcome === "UNCHANGED"
                ? "Order already has this status."
                : "Order status updated successfully.",
            data: result.order
        });
    } catch (error) {
        console.error("Admin update order error:", error);
        return next(error);
    }
};

const deleteOrder = async (req, res, next) => {
    try {
        const result = await adminOrderService.deleteOrder(
            req.params.orderId
        );

        if (result.outcome === "NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order deleted successfully."
        });
    } catch (error) {
        console.error("Admin delete order error:", error);
        return next(error);
    }
};

module.exports = {
    getAllOrders,
    updateOrderStatus,
    deleteOrder
};