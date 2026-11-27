const adminAssignmentService =
    require("../services/assignmentService");

const getAllAssignments = async (req, res, next) => {
    try {
        const assignments =
            await adminAssignmentService.getAllAssignments();

        return res.status(200).json({
            success: true,
            message: "Assignments retrieved successfully.",
            count: assignments.length,
            assignments
        });
    } catch (error) {
        console.error("Admin get assignments error:", error);
        return next(error);
    }
};

const getApprovedCouriers = async (req, res, next) => {
    try {
        const couriers =
            await adminAssignmentService.getApprovedCouriers();

        return res.status(200).json({
            success: true,
            message: "Approved couriers retrieved successfully.",
            count: couriers.length,
            couriers
        });
    } catch (error) {
        console.error("Admin get couriers error:", error);
        return next(error);
    }
};

const assignOrderToCourier = async (req, res, next) => {
    try {
        const { orderId, courierId } = req.body || {};

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!orderId || !uuidRegex.test(orderId)) {
            return res.status(400).json({
                success: false,
                message: "A valid order ID is required."
            });
        }

        if (!courierId || !uuidRegex.test(courierId)) {
            return res.status(400).json({
                success: false,
                message: "A valid courier ID is required."
            });
        }

        const result =
            await adminAssignmentService.assignOrderToCourier(
                orderId,
                courierId,
                req.user.userId
            );

        if (result.outcome === "ORDER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (result.outcome === "COURIER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Approved courier not found."
            });
        }

        if (result.outcome === "ORDER_NOT_ASSIGNABLE") {
            return res.status(409).json({
                success: false,
                message: "This order cannot be assigned.",
                orderStatus: result.orderStatus
            });
        }

        if (result.outcome === "ALREADY_ASSIGNED") {
            return res.status(409).json({
                success: false,
                message: "This order is already assigned to that courier."
            });
        }

        const reassigned = result.outcome === "REASSIGNED";

        return res.status(reassigned ? 200 : 201).json({
            success: true,
            message: reassigned
                ? "Order reassigned successfully."
                : "Order assigned successfully.",
            assignment: result.assignment
        });

    } catch (error) {
        console.error("Admin assign order error:", error);
        return next(error);
    }
};

module.exports = {
    getAllAssignments,
    getApprovedCouriers,
    assignOrderToCourier
};