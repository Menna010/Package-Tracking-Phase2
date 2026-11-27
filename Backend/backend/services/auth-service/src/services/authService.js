const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const userModel = require("../models/userModel");

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function toPublicUser(user) {
  return {
    user_id: user.user_id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    approval_status: user.approval_status,
  };
}

function createAuthService({
  repository = userModel,
  jwtSecret = process.env.JWT_SECRET,
  jwtExpiresIn = process.env.JWT_EXPIRES_IN || "1d",
} = {}) {
  function getJwtSecret() {
    if (!jwtSecret || jwtSecret === "replace_this_with_a_long_random_secret") {
      throw createHttpError(500, "Authentication is not configured");
    }

    return jwtSecret;
  }

  async function register({
    name,
    email,
    phone,
    password,
    role = "CUSTOMER",
  }) {
    const normalizedEmail = email.toLowerCase();
    const existingUser = await repository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw createHttpError(409, "An account with this email already exists");
    }

    const userData = {
      user_id: randomUUID(),
      name,
      email: normalizedEmail,
      phone,
      password_hash: await bcrypt.hash(password, 12),
      role,
      approval_status: role === "COURIER" ? "PENDING" : null,
    };

    try {
      const user = await repository.createUser(userData);
      return toPublicUser(user);
    } catch (error) {
      if (error.code === "23505") {
        throw createHttpError(409, "An account with this email already exists");
      }

      throw error;
    }
  }

  async function login({ email, password }) {
    const user = await repository.findByEmail(email.toLowerCase());
    const passwordMatches = user
      ? await bcrypt.compare(password, user.password_hash)
      : false;

    if (!user || !passwordMatches) {
      throw createHttpError(401, "Invalid email or password");
    }

    if (user.role === "COURIER" && user.approval_status !== "APPROVED") {
      const message =
        user.approval_status === "REJECTED"
          ? "Your courier application was not approved. Please contact an administrator."
          : "Your courier account is awaiting admin approval.";

      throw createHttpError(403, message);
    }

    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      getJwtSecret(),
      { expiresIn: jwtExpiresIn },
    );

    return { token, user: toPublicUser(user) };
  }

  async function getCurrentUser(userId) {
    const user = await repository.findById(userId);

    if (!user) {
      throw createHttpError(404, "User not found");
    }

    return toPublicUser(user);
  }

  async function getPendingCouriers() {
    const couriers = await repository.findPendingCouriers();

    return couriers.map(toPublicUser);
  }

  async function updateCourierApproval(userId, status) {
    if (!["APPROVED", "REJECTED"].includes(status)) {
      throw createHttpError(
        400,
        "Approval status must be APPROVED or REJECTED",
      );
    }

    const updatedUser = await repository.updateCourierApproval(
      userId,
      status,
    );

    if (!updatedUser) {
      throw createHttpError(
        404,
        "Pending courier not found. It may have already been reviewed.",
      );
    }

    return toPublicUser(updatedUser);
  }

  return {
    register,
    login,
    getCurrentUser,
    getPendingCouriers,
    updateCourierApproval,
  };
}

module.exports = { createAuthService, createHttpError, toPublicUser };