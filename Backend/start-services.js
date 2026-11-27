
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

// Read secrets mounted by Compose.
function loadSecret(secretName, envName) {
  // Don't overwrite an environment variable that already exists.
  if (process.env[envName]) return;

  const secretPath = path.join("/run/secrets", secretName);

  try {
    const secretValue = fs.readFileSync(secretPath, "utf8").trim();

    if (secretValue) {
      process.env[envName] = secretValue;
    }
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

// Load database and authentication secrets.
loadSecret("db_password", "DB_PASSWORD");
loadSecret("jwt_secret", "JWT_SECRET");

const services = [
  {
    name: "Auth Service",
    file: "backend/services/auth-service/src/server.js",
  },
  {
    name: "Order Service",
    file: "backend/services/order-service/src/server.js",
  },
  {
    name: "Delivery Service",
    file: "backend/services/delivery-service/src/server.js",
  },
];

const children = [];
let shuttingDown = false;

// Stop all services together.
function stopAllServices(exitCode = 0) {
  if (shuttingDown) return;

  shuttingDown = true;
  process.exitCode = exitCode;

  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGTERM");
    }
  }
}

// Start each service as a separate Node.js process.
for (const service of services) {
  const child = spawn(
    process.execPath,
    [path.join(__dirname, service.file)],
    {
      stdio: "inherit",
      env: process.env,
    }
  );

  children.push(child);

  child.on("error", (error) => {
    console.error(`${service.name} failed:`, error);
    stopAllServices(1);
  });

  child.on("exit", (code, signal) => {
    if (!shuttingDown) {
      console.error(
        `${service.name} stopped unexpectedly.`
      );

      stopAllServices(code === 0 ? 1 : (code ?? 1));
    }
  });
}

// Handle shutdown signals.
process.on("SIGINT", () => stopAllServices(0));
process.on("SIGTERM", () => stopAllServices(0));
