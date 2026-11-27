const express = require("express");
const router = express.Router();

const authMiddleware =
    require("../middleware/authMiddleware");

const requireAdmin =
    require("../middleware/adminMiddleware");

const adminAssignmentController =
    require("../controllers/adminAssignmentController");

router.use(authMiddleware, requireAdmin);

router.get(
    "/",
    adminAssignmentController.getAllAssignments
);

router.get(
    "/couriers",
    adminAssignmentController.getApprovedCouriers
);

router.post(
    "/",
    adminAssignmentController.assignOrderToCourier
);

module.exports = router;