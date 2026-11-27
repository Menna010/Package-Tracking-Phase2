
const pool = require("../config/db");

// Feature 4: Create an order
const createOrder = async (orderData) => {
    const query = `
        INSERT INTO orders.orders (
            customer_id,
            pickup_location,
            dropoff_location,
            receiver_name,
            receiver_phone,
            package_description,
            package_type,
            special_handling,
            delivery_date,
            delivery_time
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *;
    `;

    const values = [
        orderData.customer_id,
        orderData.pickup_location,
        orderData.dropoff_location,
        orderData.receiver_name,
        orderData.receiver_phone,
        orderData.package_description,
        orderData.package_type,
        orderData.special_handling,
        orderData.delivery_date,
        orderData.delivery_time
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};

// Feature 5: Get all orders belonging to a customer
const getOrdersByCustomerId = async (customerId) => {
    const query = `
        SELECT *
        FROM orders.orders
        WHERE customer_id = $1
        ORDER BY created_at DESC;
    `;

    const result = await pool.query(query, [customerId]);

    return result.rows;
};

// Feature 6A: Get one order with its assigned courier
const getOrderDetailsByIdAndCustomerId = async (
    orderId,
    customerId
) => {
    const query = `
        SELECT
            o.*,
            da.assignment_id AS courier_assignment_id,
            da.assignment_status AS courier_assignment_status,
            da.assigned_at AS courier_assigned_at,
            u.user_id AS courier_id,
            u.name AS courier_name,
            u.phone AS courier_phone

        FROM orders.orders o

        LEFT JOIN delivery_assignments da
            ON da.order_id = o.order_id
            AND da.assignment_status IN ('PENDING', 'ACCEPTED')

        LEFT JOIN users u
            ON u.user_id = da.courier_id
            AND u.role = 'COURIER'

        WHERE o.order_id = $1
          AND o.customer_id = $2

        LIMIT 1;
    `;

    const result = await pool.query(query, [
        orderId,
        customerId
    ]);

    return result.rows[0] || null;
};

// Feature 6B: Cancel a pending order
const cancelOrderByIdAndCustomerId = async (
    orderId,
    customerId
) => {
    // Get a database connection for this transaction
    const client = await pool.connect();

    let transactionStarted = false;

    try {
        // Start transaction
        await client.query("BEGIN");
        transactionStarted = true;

        // Find and lock the customer's order
        const orderResult = await client.query(
            `
                SELECT order_id, order_status
                FROM orders.orders
                WHERE order_id = $1
                  AND customer_id = $2
                FOR UPDATE;
            `,
            [orderId, customerId]
        );

        // Order does not exist or belongs to another customer
        if (orderResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "NOT_FOUND"
            };
        }

        const currentOrder = orderResult.rows[0];

        // Only PENDING orders can be cancelled
        if (currentOrder.order_status !== "PENDING") {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "NOT_CANCELLABLE",
                currentStatus: currentOrder.order_status
            };
        }

        // Update order status
        const updateResult = await client.query(
            `
                UPDATE orders.orders
                SET order_status = 'CANCELLED'
                WHERE order_id = $1
                  AND customer_id = $2
                  AND order_status = 'PENDING'
                RETURNING *;
            `,
            [orderId, customerId]
        );

        if (updateResult.rows.length === 0) {
            throw new Error("Order cancellation update failed.");
        }

        // Record the status change in history
        await client.query(
            `
                INSERT INTO order_status_history (
                    history_id,
                    order_id,
                    status,
                    changed_by,
                    changed_by_user_id
                )
                VALUES (
                    gen_random_uuid(),
                    $1,
                    'CANCELLED',
                    'CUSTOMER',
                    $2
                );
            `,
            [orderId, customerId]
        );

        // Save both changes
        await client.query("COMMIT");
        transactionStarted = false;

        return {
            outcome: "CANCELLED",
            order: updateResult.rows[0]
        };

    } catch (error) {
        // Undo changes if anything fails
        if (transactionStarted) {
            await client.query("ROLLBACK").catch(
                rollbackError => {
                    console.error(
                        "Cancellation rollback error:",
                        rollbackError
                    );
                }
            );
        }

        throw error;

    } finally {
        // Always release the database connection
        client.release();
    }
};

module.exports = {
    createOrder,
    getOrdersByCustomerId,
    getOrderDetailsByIdAndCustomerId,
    cancelOrderByIdAndCustomerId
};
