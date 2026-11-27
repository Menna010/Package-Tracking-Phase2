const { createAuthService } = require("../services/authService");
const {
  validateRegistration,
  validateLogin,
} = require("../validators/authValidator");

function createAuthController(authService = createAuthService()) {
  async function register(req, res, next) {
    try {
      const input = validateRegistration(req.body);
      const user = await authService.register(input);

      res.status(201).json({
        message: "User registered successfully",
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async function login(req, res, next) {
    try {
      const input = validateLogin(req.body);
      const { token, user } = await authService.login(input);

      res.status(200).json({
        message: "Login successful",
        token,
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async function getCurrentUser(req, res, next) {
    try {
      const user = await authService.getCurrentUser(req.user.userId);
      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  }

  async function getPendingCouriers(req, res, next) {
    try {
      const couriers = await authService.getPendingCouriers();

      res.status(200).json({
        message: "Pending couriers retrieved successfully",
        count: couriers.length,
        couriers,
      });
    } catch (error) {
      next(error);
    }
  }

  async function updateCourierApproval(req, res, next) {
    try {
      const { status } = req.body;

      const user = await authService.updateCourierApproval(
        req.params.id,
        status,
      );

      res.status(200).json({
        message: `Courier ${status.toLowerCase()} successfully`,
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  return {
    register,
    login,
    getCurrentUser,
    getPendingCouriers,
    updateCourierApproval,
  };
}

module.exports = { createAuthController };