
const pool = require("../config/db");

async function requireApprovedCourier(req, res, next) {

    // First check the role stored in the JWT
    if (!req.user || req.user.role !== "COURIER") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Couriers only."
        });
    }

    try {

        // Verify the courier account in PostgreSQL
        const result = await pool.query(
            `
                SELECT user_id, role, approval_status
                FROM users
                WHERE user_id = $1;
            `,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: "Courier account not found."
            });
        }

        const courier = result.rows[0];

        if (courier.role !== "COURIER") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Couriers only."
            });
        }

        if (courier.approval_status !== "APPROVED") {
            return res.status(403).json({
                success: false,
                message: "Courier account is not approved."
            });
        }

        return next();

    } catch (error) {
        console.error("Courier authorization error:", error);
        return next(error);
    }
}

module.exports = {
    requireApprovedCourier
};
