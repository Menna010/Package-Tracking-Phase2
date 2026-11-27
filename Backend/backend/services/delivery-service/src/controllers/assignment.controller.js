const assignmentService = require("../services/assignment.service");

// Feature 7A: Get authenticated courier's assignments
async function getAssignmentsByCourierId(req, res, next) {

    try {

        const courierId = req.user.userId;

        const assignments =
            await assignmentService.getAssignmentsByCourierId(courierId);

        return res.status(200).json({
            success: true,
            message: "Courier assignments retrieved successfully.",
            count: assignments.length,
            assignments
        });

    } catch (error) {
        console.error("Get courier assignments error:", error);
        return next(error);
    }
}

// Feature 7B: Accept or decline an assignment
async function respondToAssignment(req, res, next) {

    try {

        const assignmentId = req.params.assignmentId;
        const courierId = req.user.userId;
        const response = req.body?.response;

        // Validate response
        if (!["ACCEPTED", "DECLINED"].includes(response)) {

            return res.status(400).json({
                success: false,
                message: "Response must be ACCEPTED or DECLINED."
            });
        }

        const result = await assignmentService.respondToAssignment(
            assignmentId,
            courierId,
            response
        );

        if (result.outcome === "NOT_FOUND") {

            return res.status(404).json({
                success: false,
                message: "Assignment not found."
            });
        }

        if (result.outcome === "FORBIDDEN") {

            return res.status(403).json({
                success: false,
                message: "This assignment does not belong to you."
            });
        }

        if (result.outcome === "NOT_PENDING") {

            return res.status(409).json({
                success: false,
                message: "You can only respond to pending assignments.",
                currentStatus: result.currentStatus
            });
        }

        return res.status(200).json({
            success: true,
            message: `Assignment ${response.toLowerCase()} successfully.`,
            assignment: result.assignment
        });

    } catch (error) {

        console.error("Respond to assignment error:", error);
        return next(error);
    }
}

// Feature 8: Update an assigned order's delivery status
async function updateAssignedOrderStatus(req, res, next) {

    try {

        const assignmentId = req.params.assignmentId;
        const courierId = req.user.userId;
        const status = req.body?.status;

        // Only these statuses can be set by a courier
        const allowedStatuses = [
            "PICKED_UP",
            "IN_TRANSIT",
            "DELIVERED"
        ];

        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                success: false,
                message: "Status must be PICKED_UP, IN_TRANSIT, or DELIVERED."
            });
        }

        const result =
            await assignmentService.updateAssignedOrderStatus(
                assignmentId,
                courierId,
                status
            );

        if (result.outcome === "NOT_FOUND") {

            return res.status(404).json({
                success: false,
                message: "Assignment not found."
            });
        }

        if (result.outcome === "FORBIDDEN") {

            return res.status(403).json({
                success: false,
                message: "This assignment does not belong to you."
            });
        }

        if (result.outcome === "NOT_ACCEPTED") {

            return res.status(409).json({
                success: false,
                message: "You must accept the assignment before updating its order status.",
                currentAssignmentStatus: result.currentAssignmentStatus
            });
        }

        if (result.outcome === "INVALID_TRANSITION") {

            return res.status(409).json({
                success: false,
                message: "Invalid order status transition.",
                currentStatus: result.currentStatus,
                requestedStatus: status
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully.",
            order: result.order
        });

    } catch (error) {

        console.error("Update assigned order status error:", error);
        return next(error);
    }
}

module.exports = {
    getAssignmentsByCourierId,
    respondToAssignment,
    updateAssignedOrderStatus
};