const express = require("express");
const router = express.Router();

const adminOrderController =
    require("../controllers/adminOrderController");

const authMiddleware =
    require("../middleware/authMiddleware");

const { requireAdmin } =
    require("../middleware/roleMiddleware");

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

router.use(authMiddleware, requireAdmin);

router.get("/", adminOrderController.getAllOrders);

router.patch(
    "/:orderId/status",
    validateOrderId,
    adminOrderController.updateOrderStatus
);

router.delete(
    "/:orderId",
    validateOrderId,
    adminOrderController.deleteOrder
);

module.exports = router;