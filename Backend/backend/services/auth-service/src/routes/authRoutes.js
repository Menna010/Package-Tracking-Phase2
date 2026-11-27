const express = require("express");
const { createAuthController } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

function createAuthRouter({
  authController = createAuthController(),
  authenticate = authMiddleware,
} = {}) {
  const router = express.Router();

  router.post("/register", authController.register);
  router.post("/login", authController.login);
  router.get("/me", authenticate, authController.getCurrentUser);

  // Admin-only courier approval routes.
  router.get(
    "/admin/couriers/pending",
    authenticate,
    requireRole("ADMIN"),
    authController.getPendingCouriers,
  );

  router.patch(
    "/admin/couriers/:id/approval",
    authenticate,
    requireRole("ADMIN"),
    authController.updateCourierApproval,
  );

  return router;
}

module.exports = { createAuthRouter };