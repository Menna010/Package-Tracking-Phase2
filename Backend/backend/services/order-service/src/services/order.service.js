
// Temporary order data until we connect PostgreSQL
const orders = [
  {
    id: "101",
    customerId: "customer-1",
    status: "Pending",
    createdAt: "November 4, 2026",
    pickupLocation: "15 Example Street, Cairo",
    receiverName: "Ahmed Mohamed",
    receiverPhone: "01012345678",
    dropoffLocation: "20 Example Street, Giza",
    packageDescription: "University documents",
    packageType: "Document",
    specialHandling: false,
    deliveryDate: "November 6, 2026",
    deliveryTime: "2:00 PM",
    pickupTime: null,
    courierName: null,
    courierPhone: null
  },
  {
    id: "102",
    customerId: "customer-2",
    status: "Pending",
    createdAt: "November 5, 2026",
    pickupLocation: "Dokki, Giza",
    receiverName: "Sara Ali",
    receiverPhone: "01098765432",
    dropoffLocation: "Maadi, Cairo",
    packageDescription: "Clothes",
    packageType: "Clothing",
    specialHandling: false,
    deliveryDate: "November 7, 2026",
    deliveryTime: "2:00 PM",
    pickupTime: null,
    courierName: null,
    courierPhone: null
  },
  {
    id: "103",
    customerId: "customer-3",
    status: "Pending",
    createdAt: "November 5, 2026",
    pickupLocation: "Mohandessin, Giza",
    receiverName: "Mona Hassan",
    receiverPhone: "01055556666",
    dropoffLocation: "Heliopolis, Cairo",
    packageDescription: "Electronic device",
    packageType: "Electronics",
    specialHandling: true,
    deliveryDate: "November 8, 2026",
    deliveryTime: "3:00 PM",
    pickupTime: null,
    courierName: null,
    courierPhone: null
  }
];

// Temporary status history until PostgreSQL is connected
const statusHistory = [
  {
    orderId: "101",
    status: "Pending",
    changedBy: "Customer",
    changedByUserId: "customer-1",
    changedAt: new Date().toISOString()
  },
  {
    orderId: "102",
    status: "Pending",
    changedBy: "Customer",
    changedByUserId: "customer-2",
    changedAt: new Date().toISOString()
  },
  {
    orderId: "103",
    status: "Pending",
    changedBy: "Customer",
    changedByUserId: "customer-3",
    changedAt: new Date().toISOString()
  }
];

// Find one order using its ID
function getOrderById(orderId) {
  return orders.find(order => order.id === orderId);
}

// Cancel an order if it belongs to the customer and is still Pending
function cancelOrder(orderId, customerId) {
  const order = getOrderById(orderId);

  if (!order) {
    return {
      success: false,
      message: "Order not found"
    };
  }

  // Check whether the customer owns this order
  if (order.customerId !== customerId) {
    return {
      success: false,
      message: "You are not authorized to cancel this order"
    };
  }

  // Only pending orders can be cancelled
  if (order.status !== "Pending") {
    return {
      success: false,
      message: "Only pending orders can be cancelled"
    };
  }

  order.status = "Cancelled";

  statusHistory.push({
    orderId,
    status: "Cancelled",
    changedBy: "Customer",
    changedByUserId: customerId,
    changedAt: new Date().toISOString()
  });

  return {
    success: true,
    message: "Order cancelled successfully",
    order
  };
}

// Update order status and record the change
function updateOrderStatus(orderId, newStatus, changedBy, changedByUserId) {
  const order = getOrderById(orderId);

  if (!order) {
    return {
      success: false,
      message: "Order not found"
    };
  }

  const allowedTransitions = {
    "Pending": "Picked Up",
    "Picked Up": "In Transit",
    "In Transit": "Delivered"
  };

  if (allowedTransitions[order.status] !== newStatus) {
    return {
      success: false,
      message: `Cannot change order status from ${order.status} to ${newStatus}`
    };
  }

  order.status = newStatus;

  // Record the pickup time when the courier collects the package
  if (newStatus === "Picked Up") {
    order.pickupTime = new Date().toISOString();
  }

  // Record every status change
  statusHistory.push({
    orderId,
    status: newStatus,
    changedBy,
    changedByUserId,
    changedAt: new Date().toISOString()
  });

  return {
    success: true,
    message: "Order status updated successfully",
    order
  };
}

// Retrieve the status history of an order
function getOrderStatusHistory(orderId) {
  const order = getOrderById(orderId);

  if (!order) {
    return null;
  }

  return statusHistory.filter(
    history => history.orderId === orderId
  );
}

module.exports = {
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getOrderStatusHistory
};
