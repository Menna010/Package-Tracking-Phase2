const pool = require("../config/db");

const getAllAssignments = async () => {
    const result = await pool.query(`
        SELECT
            o.order_id,
            o.order_status,
            o.created_at,
            o.pickup_location,
            o.dropoff_location,
            o.receiver_name,
            o.receiver_phone,
            o.package_type,

            da.assignment_id,
            da.courier_id,
            da.assignment_status,
            da.assigned_at,

            u.name AS courier_name,
            u.email AS courier_email,
            u.phone AS courier_phone

        FROM orders.orders o

        LEFT JOIN delivery_assignments da
            ON da.order_id = o.order_id
            AND da.assignment_status IN ('PENDING', 'ACCEPTED')

        LEFT JOIN users u
            ON u.user_id = da.courier_id

        ORDER BY o.created_at DESC;
    `);

    return result.rows;
};

const getApprovedCouriers = async () => {
    const result = await pool.query(`
        SELECT
            user_id,
            name,
            email,
            phone
        FROM users
        WHERE role = 'COURIER'
          AND approval_status = 'APPROVED'
        ORDER BY name ASC;
    `);

    return result.rows;
};

const assignOrderToCourier = async (
    orderId,
    courierId,
    adminId
) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        // Check and lock the order.
        const orderResult = await client.query(
            `SELECT order_id, order_status
             FROM orders.orders
             WHERE order_id = $1
             FOR UPDATE;`,
            [orderId]
        );

        if (orderResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return { outcome: "ORDER_NOT_FOUND" };
        }

        const order = orderResult.rows[0];

        if (
            order.order_status === "CANCELLED" ||
            order.order_status === "DELIVERED"
        ) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return {
                outcome: "ORDER_NOT_ASSIGNABLE",
                orderStatus: order.order_status
            };
        }

        // Only approved courier accounts can receive assignments.
        const courierResult = await client.query(
            `SELECT user_id
             FROM users
             WHERE user_id = $1
               AND role = 'COURIER'
               AND approval_status = 'APPROVED';`,
            [courierId]
        );

        if (courierResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return { outcome: "COURIER_NOT_FOUND" };
        }

        // Find the current active assignment, if one exists.
        const currentResult = await client.query(
            `SELECT assignment_id, courier_id, assignment_status
             FROM delivery_assignments
             WHERE order_id = $1
               AND assignment_status IN ('PENDING', 'ACCEPTED')
             FOR UPDATE;`,
            [orderId]
        );

        const currentAssignment = currentResult.rows[0];

        if (
            currentAssignment &&
            currentAssignment.courier_id === courierId
        ) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return { outcome: "ALREADY_ASSIGNED" };
        }

        // Preserve the previous assignment as history.
        if (currentAssignment) {
            await client.query(
                `UPDATE delivery_assignments
                 SET assignment_status = 'REASSIGNED'
                 WHERE assignment_id = $1;`,
                [currentAssignment.assignment_id]
            );
        }

        // Create the new assignment.
        const newAssignmentResult = await client.query(
            `INSERT INTO delivery_assignments (
                assignment_id,
                order_id,
                courier_id,
                assigned_by,
                assignment_status
            )
            VALUES (
                gen_random_uuid(),
                $1,
                $2,
                $3,
                'PENDING'
            )
            RETURNING *;`,
            [orderId, courierId, adminId]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        return {
            outcome: currentAssignment ? "REASSIGNED" : "ASSIGNED",
            assignment: newAssignmentResult.rows[0]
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

module.exports = {
    getAllAssignments,
    getApprovedCouriers,
    assignOrderToCourier
};