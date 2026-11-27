const express = require("express");

const assignmentController =
    require("../controllers/assignment.controller");

const authMiddleware =
    require("../middleware/authMiddleware");

const {
    requireApprovedCourier
} = require("../middleware/roleMiddleware");

const router = express.Router();

// Validate assignment UUID
const validateAssignmentId = (req, res, next) => {

    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(req.params.assignmentId)) {

        return res.status(400).json({
            success: false,
            message: "Invalid assignment ID."
        });
    }

    next();
};

// Feature 7A: Get courier's assigned orders
router.get(
    "/courier",
    authMiddleware,
    requireApprovedCourier,
    assignmentController.getAssignmentsByCourierId
);

// Feature 7B: Accept or decline assignment
router.patch(
    "/:assignmentId/respond",
    authMiddleware,
    requireApprovedCourier,
    validateAssignmentId,
    assignmentController.respondToAssignment
);

// Feature 8: Update the status of an assigned order
router.patch(
    "/:assignmentId/status",
    authMiddleware,
    requireApprovedCourier,
    validateAssignmentId,
    assignmentController.updateAssignedOrderStatus
);

module.exports = router;