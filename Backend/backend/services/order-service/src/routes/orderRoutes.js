
const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");

const {
    validateCreateOrder
} = require("../validators/orderValidator");

const authMiddleware = require("../middleware/authMiddleware");

// Customers only
const customerOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "CUSTOMER") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Customers only."
        });
    }

    next();
};

// Validate PostgreSQL UUID
const validateOrderId = (req, res, next) => {
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(req.params.orderId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order ID."
        });
    }

    next();
};

// Feature 4: Create Order
router.post(
    "/",
    authMiddleware,
    customerOnly,
    validateCreateOrder,
    orderController.createOrder
);

// Feature 5: My Orders
router.get(
    "/",
    authMiddleware,
    customerOnly,
    orderController.getMyOrders
);

// Feature 6A: Order Details
router.get(
    "/:orderId",
    authMiddleware,
    customerOnly,
    validateOrderId,
    orderController.getOrderById
);

// Feature 6B: Cancel Order
router.patch(
    "/:orderId/cancel",
    authMiddleware,
    customerOnly,
    validateOrderId,
    orderController.cancelOrder
);

module.exports = router;
