const orderService = require("../services/order.service");

function getOrderById(req, res) {
  const orderId = req.params.id;

  const order = orderService.getOrderById(orderId);

  if (!order) {
    return res.status(404).json({
      message: "Order not found"
    });
  }

  return res.status(200).json({
    message: "Order retrieved successfully",
    order: order
  });
}

function cancelOrder(req, res) {
  const orderId = req.params.id;
  const { customerId } = req.body;

  if (!customerId) {
    return res.status(400).json({
      message: "Customer ID is required"
    });
  }

  const result = orderService.cancelOrder(orderId, customerId);

  if (!result.success) {
    let statusCode = 400;

    if (result.message === "Order not found") {
      statusCode = 404;
    } else if (
      result.message === "You are not authorized to cancel this order"
    ) {
      statusCode = 403;
    }

    return res.status(statusCode).json({
      message: result.message
    });
  }

  return res.status(200).json({
    message: result.message,
    order: result.order
  });
}


function updateOrderStatus(req, res) {
  const orderId = req.params.id;
  const { status, changedBy, changedByUserId } = req.body;

  if (!status || !changedBy || !changedByUserId) {
    return res.status(400).json({
      message: "Status, changedBy, and changedByUserId are required."
    });
  }

  const result = orderService.updateOrderStatus(
    orderId,
    status,
    changedBy,
    changedByUserId
  );

  if (!result.success) {
    const statusCode =
      result.message === "Order not found" ? 404 : 400;

    return res.status(statusCode).json({
      message: result.message
    });
  }

  return res.status(200).json({
    message: result.message,
    order: result.order
  });
}

function getOrderStatusHistory(req, res) {
  const orderId = req.params.id;

  const history = orderService.getOrderStatusHistory(orderId);

  if (history === null) {
    return res.status(404).json({
      message: "Order not found"
    });
  }

  return res.status(200).json({
    message: "Order status history retrieved successfully",
    history
  });
}

module.exports = {
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getOrderStatusHistory
};