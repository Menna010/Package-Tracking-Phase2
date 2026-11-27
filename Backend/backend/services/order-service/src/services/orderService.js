
const orderModel = require("../models/orderModel");

// Feature 4: Create an order
const createOrder = async (customerId, orderData) => {
    const newOrder = {
        customer_id: customerId,

        pickup_location: orderData.pickup_location.trim(),
        dropoff_location: orderData.dropoff_location.trim(),

        receiver_name: orderData.receiver_name.trim(),
        receiver_phone: orderData.receiver_phone.trim(),

        package_description:
            orderData.package_description?.trim() || null,

        package_type: orderData.package_type.toUpperCase(),

        special_handling: orderData.special_handling ?? false,

        delivery_date: orderData.delivery_date || null,
        delivery_time: orderData.delivery_time || null
    };

    return orderModel.createOrder(newOrder);
};

// Feature 5: Get customer's orders
const getMyOrders = async (customerId) => {
    return orderModel.getOrdersByCustomerId(customerId);
};

// Feature 6A: Get order details
const getOrderDetails = async (orderId, customerId) => {
    const order = await orderModel.getOrderDetailsByIdAndCustomerId(
        orderId,
        customerId
    );

    if (!order) {
        return null;
    }

    const {
        courier_assignment_id,
        courier_assignment_status,
        courier_assigned_at,
        courier_id,
        courier_name,
        courier_phone,
        ...orderDetails
    } = order;

    return {
        ...orderDetails,

        courier: courier_id
            ? {
                user_id: courier_id,
                name: courier_name,
                phone: courier_phone
            }
            : null,

        assignment: courier_assignment_id
            ? {
                assignment_id: courier_assignment_id,
                assignment_status: courier_assignment_status,
                assigned_at: courier_assigned_at
            }
            : null
    };
};

// Feature 6B: Cancel a pending order
const cancelOrder = async (orderId, customerId) => {
    return orderModel.cancelOrderByIdAndCustomerId(
        orderId,
        customerId
    );
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderDetails,
    cancelOrder
};
