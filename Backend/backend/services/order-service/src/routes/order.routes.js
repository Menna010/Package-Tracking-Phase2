const express = require("express");
const orderController = require("../controllers/order.controller");

const router = express.Router();

// GET /api/orders/:id
router.get("/:id", orderController.getOrderById);

// PATCH /api/orders/:id/cancel
router.patch("/:id/cancel", orderController.cancelOrder);

// PATCH /api/orders/:id/status
router.patch("/:id/status", orderController.updateOrderStatus);

// GET /api/orders/:id/history
router.get("/:id/history", orderController.getOrderStatusHistory);

module.exports = router;