const pool = require("../config/db");

// Feature 7A: Retrieve assignments belonging to one courier
const getAssignmentsByCourierId = async (courierId) => {

    const query = `
        SELECT
            da.assignment_id,
            da.order_id,
            da.courier_id,
            da.assignment_status,
            da.assigned_at,

            o.customer_id,
            o.order_status,
            o.created_at,

            o.pickup_location,
            o.dropoff_location,

            o.receiver_name,
            o.receiver_phone,

            o.package_description,
            o.package_type,
            o.special_handling,

            o.delivery_date,
            o.delivery_time,
            o.pickup_time

        FROM delivery_assignments da

        INNER JOIN orders.orders o
            ON o.order_id = da.order_id

        WHERE da.courier_id = $1
          AND da.assignment_status IN ('PENDING', 'ACCEPTED')

        ORDER BY da.assigned_at DESC;
    `;

    const result = await pool.query(query, [courierId]);

    return result.rows.map(row => ({
        assignment_id: row.assignment_id,
        order_id: row.order_id,
        courier_id: row.courier_id,
        assignment_status: row.assignment_status,
        assigned_at: row.assigned_at,

        order: {
            order_id: row.order_id,
            customer_id: row.customer_id,
            order_status: row.order_status,
            created_at: row.created_at,

            pickup_location: row.pickup_location,
            dropoff_location: row.dropoff_location,

            receiver_name: row.receiver_name,
            receiver_phone: row.receiver_phone,

            package_description: row.package_description,
            package_type: row.package_type,
            special_handling: row.special_handling,

            delivery_date: row.delivery_date,
            delivery_time: row.delivery_time,
            pickup_time: row.pickup_time
        }
    }));
};

// Feature 7B: Accept or decline an assignment
const respondToAssignment = async (
    assignmentId,
    courierId,
    response
) => {

    const client = await pool.connect();

    let transactionStarted = false;

    try {

        await client.query("BEGIN");
        transactionStarted = true;

        // Find and lock the assignment
        const assignmentResult = await client.query(
            `
                SELECT
                    assignment_id,
                    order_id,
                    courier_id,
                    assignment_status,
                    assigned_at

                FROM delivery_assignments

                WHERE assignment_id = $1

                FOR UPDATE;
            `,
            [assignmentId]
        );

        // Assignment doesn't exist
        if (assignmentResult.rows.length === 0) {

            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "NOT_FOUND"
            };
        }

        const assignment = assignmentResult.rows[0];

        // Verify ownership
        if (assignment.courier_id !== courierId) {

            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "FORBIDDEN"
            };
        }

        // Only pending assignments can be answered
        if (assignment.assignment_status !== "PENDING") {

            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "NOT_PENDING",
                currentStatus: assignment.assignment_status
            };
        }

        // Update assignment status
        const updateResult = await client.query(
            `
                UPDATE delivery_assignments

                SET assignment_status = $3

                WHERE assignment_id = $1
                  AND courier_id = $2
                  AND assignment_status = 'PENDING'

                RETURNING *;
            `,
            [assignmentId, courierId, response]
        );

        if (updateResult.rows.length === 0) {
            throw new Error("Assignment response update failed.");
        }

        // Save transaction
        await client.query("COMMIT");
        transactionStarted = false;

        return {
            outcome: "UPDATED",
            assignment: updateResult.rows[0]
        };

    } catch (error) {

        if (transactionStarted) {
            await client.query("ROLLBACK").catch(rollbackError => {
                console.error("Assignment rollback error:", rollbackError);
            });
        }

        throw error;

    } finally {

        client.release();
    }
};

// Feature 8: Update the status of an accepted order
const updateAssignedOrderStatus = async (
    assignmentId,
    courierId,
    newStatus
) => {

    const client = await pool.connect();

    let transactionStarted = false;

    // Define the only permitted order status transitions
    const allowedTransitions = {
        PENDING: "PICKED_UP",
        PICKED_UP: "IN_TRANSIT",
        IN_TRANSIT: "DELIVERED"
    };

    try {

        // Start transaction
        await client.query("BEGIN");
        transactionStarted = true;

        // Find and lock both the assignment and its order
        const assignmentResult = await client.query(
            `
                SELECT
                    da.assignment_id,
                    da.order_id,
                    da.courier_id,
                    da.assignment_status,

                    o.order_status

                FROM delivery_assignments da

                INNER JOIN orders.orders o
                    ON o.order_id = da.order_id

                WHERE da.assignment_id = $1

                FOR UPDATE OF da, o;
            `,
            [assignmentId]
        );

        // Assignment or its order doesn't exist
        if (assignmentResult.rows.length === 0) {

            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "NOT_FOUND"
            };
        }

        const assignment = assignmentResult.rows[0];

        // Verify that this assignment belongs to the logged-in courier
        if (assignment.courier_id !== courierId) {

            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "FORBIDDEN"
            };
        }

        // Courier must accept the assignment first
        if (assignment.assignment_status !== "ACCEPTED") {

            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "NOT_ACCEPTED",
                currentAssignmentStatus: assignment.assignment_status
            };
        }

        const currentStatus = assignment.order_status;

        // Check whether the requested transition is valid
        if (allowedTransitions[currentStatus] !== newStatus) {

            await client.query("ROLLBACK");
            transactionStarted = false;

            return {
                outcome: "INVALID_TRANSITION",
                currentStatus
            };
        }

        // Update the order status
        // Set pickup_time only when the courier picks up the package
        const orderResult = await client.query(
            `
        UPDATE orders.orders

        SET
            order_status = $2::VARCHAR,

            pickup_time = CASE
                WHEN $2::VARCHAR = 'PICKED_UP'
                THEN CURRENT_TIMESTAMP
                ELSE pickup_time
            END

        WHERE order_id = $1

        RETURNING *;
    `,
            [assignment.order_id, newStatus]
        );

        // Save the status change in the history table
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
                    $2,
                    'COURIER',
                    $3
                );
            `,
            [
                assignment.order_id,
                newStatus,
                courierId
            ]
        );

        // Commit both changes together
        await client.query("COMMIT");
        transactionStarted = false;

        return {
            outcome: "UPDATED",
            order: orderResult.rows[0]
        };

    } catch (error) {

        // Undo changes if anything failed
        if (transactionStarted) {

            await client.query("ROLLBACK").catch(rollbackError => {
                console.error("Order status rollback error:", rollbackError);
            });
        }

        throw error;

    } finally {

        client.release();
    }
};

module.exports = {
    getAssignmentsByCourierId,
    respondToAssignment,
    updateAssignedOrderStatus
};