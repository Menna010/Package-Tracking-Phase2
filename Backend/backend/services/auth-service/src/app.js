const express = require("express");
const cors = require("cors");
const { createAuthService } = require("./services/authService");
const { createAuthController } = require("./controllers/authController");
const { createAuthRouter } = require("./routes/authRoutes");
const { createAuthMiddleware } = require("./middleware/authMiddleware");

function createApp({ authService, authenticate } = {}) {
  const app = express();
  const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:4200";
  const service = authService || createAuthService();
  const controller = createAuthController(service);
  const middleware = authenticate || createAuthMiddleware();

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

// Welcome route
  app.get("/", (req, res) => {
    res.status(200).json({
      service: "Auth Service",
      message: "Authentication API is running!",
    });
  });

// Health check
  app.get("/health", (req, res) => {
    res.status(200).json({
      service: "Auth Service",
      status: "OK",
    });
  });

  app.use("/api/auth", createAuthRouter({
    authController: controller,
    authenticate: middleware,
  }));

  app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  app.use((error, req, res, next) => {
    const statusCode = error.statusCode || error.status;

    if (statusCode) {
      return res.status(statusCode).json({
        error: error.message,
        ...(error.details ? { details: error.details } : {}),
      });
    }

    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = createApp();
module.exports.createApp = createApp;
