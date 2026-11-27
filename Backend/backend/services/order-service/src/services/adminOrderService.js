const pool = require("../config/db");

const getAllOrders = async () => {
    const result = await pool.query(`
        SELECT
            o.*,
            da.assignment_id,
            da.courier_id,
            da.assignment_status,
            da.assigned_at,
            u.name AS courier_name,
            u.phone AS courier_phone
        FROM orders.orders o
        LEFT JOIN delivery_assignments da
            ON da.order_id = o.order_id
            AND da.assignment_status IN ('PENDING', 'ACCEPTED')
        LEFT JOIN users u
            ON u.user_id = da.courier_id
            AND u.role = 'COURIER'
        ORDER BY o.created_at DESC;
    `);

    return result.rows;
};

const updateOrderStatus = async (orderId, newStatus, adminId) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        const currentResult = await client.query(
            `SELECT * FROM orders.orders
             WHERE order_id = $1
             FOR UPDATE;`,
            [orderId]
        );

        if (currentResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return { outcome: "NOT_FOUND" };
        }

        const currentOrder = currentResult.rows[0];

        if (currentOrder.order_status === newStatus) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return {
                outcome: "UNCHANGED",
                order: currentOrder
            };
        }

        const updateResult = await client.query(
            `UPDATE orders.orders
             SET order_status = $2
             WHERE order_id = $1
             RETURNING *;`,
            [orderId, newStatus]
        );

        await client.query(
            `INSERT INTO order_status_history (
                history_id,
                order_id,
                status,
                changed_by,
                changed_by_user_id
            )
            VALUES (
                gen_random_uuid(),
                $1,
                $2,
                'ADMIN',
                $3
            );`,
            [orderId, newStatus, adminId]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        return {
            outcome: "UPDATED",
            order: updateResult.rows[0]
        };

    } catch (error) {
        if (transactionStarted) {
            await client.query("ROLLBACK").catch(console.error);
        }
        throw error;
    } finally {
        client.release();
    }
};

const deleteOrder = async (orderId) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        const orderResult = await client.query(
            `SELECT order_id
             FROM orders.orders
             WHERE order_id = $1
             FOR UPDATE;`,
            [orderId]
        );

        if (orderResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return { outcome: "NOT_FOUND" };
        }

        // Remove assignment records before deleting the order.
        await client.query(
            `DELETE FROM delivery_assignments
             WHERE order_id = $1;`,
            [orderId]
        );

        // Remove status history because it references the order.
        await client.query(
            `DELETE FROM order_status_history
             WHERE order_id = $1;`,
            [orderId]
        );

        await client.query(
            `DELETE FROM orders.orders
             WHERE order_id = $1;`,
            [orderId]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        return { outcome: "DELETED" };

    } catch (error) {
        if (transactionStarted) {
            await client.query("ROLLBACK").catch(console.error);
        }
        throw error;
    } finally {
        client.release();
    }
};

module.exports = {
    getAllOrders,
    updateOrderStatus,
    deleteOrder
};