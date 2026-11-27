const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const { createAuthService } = require("../src/services/authService");
const { createAuthMiddleware } = require("../src/middleware/authMiddleware");
const { requireRole } = require("../src/middleware/roleMiddleware");

const JWT_SECRET = "test-secret-that-is-not-used-outside-tests";
const servers = [];

function createRepository() {
  const usersById = new Map();

  return {
    async findByEmail(email) {
      return [...usersById.values()].find((user) => user.email === email) || null;
    },
    async findById(userId) {
      return usersById.get(userId) || null;
    },
async createUser(user) {
  if (await this.findByEmail(user.email)) {
    const error = new Error("duplicate key");
    error.code = "23505";
    throw error;
  }

  usersById.set(user.user_id, { ...user });
  return { ...user };
},

async findPendingCouriers() {
  return [...usersById.values()].filter(
    (user) =>
      user.role === "COURIER" &&
      user.approval_status === "PENDING",
  );
},

async updateCourierApproval(userId, status) {
  const user = usersById.get(userId);

  if (
    !user ||
    user.role !== "COURIER" ||
    user.approval_status !== "PENDING"
  ) {
    return null;
  }

  user.approval_status = status;
  return { ...user };
},

usersById,
  };
}

async function createTestServer() {
  const repository = createRepository();
  const authService = createAuthService({ repository, jwtSecret: JWT_SECRET, jwtExpiresIn: "1h" });
  const app = createApp({
    authService,
    authenticate: createAuthMiddleware({ jwtSecret: JWT_SECRET }),
  });
  const server = app.listen(0);
  servers.push(server);
  await new Promise((resolve) => server.once("listening", resolve));
  const port = server.address().port;

  return { repository, url: `http://127.0.0.1:${port}` };
}

async function request(url, path, options = {}) {
  const response = await fetch(`${url}${path}`, options);
  return { status: response.status, body: await response.json() };
}

const registration = {
  name: "Test User",
  email: "test@example.com",
  phone: "01012345678",
  password: "SecurePass123!",
};

after(async () => {
  await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
});

test("registration validates input, creates a customer, hashes passwords, and prevents duplicates", async () => {
  const { repository, url } = await createTestServer();
  const invalid = await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...registration, email: "not-an-email" }),
  });
  assert.equal(invalid.status, 400);

  const registered = await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(registration),
  });
  assert.equal(registered.status, 201);
  assert.equal(registered.body.user.role, "CUSTOMER");
  assert.equal(registered.body.user.password_hash, undefined);
  const storedUser = [...repository.usersById.values()][0];
  assert.notEqual(storedUser.password_hash, registration.password);

  const duplicate = await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(registration),
  });
  assert.equal(duplicate.status, 409);

  const roleAttempt = await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...registration, email: "other@example.com", role: "ADMIN" }),
  });
  assert.equal(roleAttempt.status, 400);
});

test("login returns a JWT and rejects incorrect credentials", async () => {
  const { url } = await createTestServer();
  await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(registration),
  });

  const login = await request(url, "/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: registration.email, password: registration.password }),
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.password_hash, undefined);
  const payload = jwt.verify(login.body.token, JWT_SECRET);
  assert.equal(payload.role, "CUSTOMER");
  assert.equal(payload.userId, login.body.user.user_id);
  assert.equal(payload.password, undefined);

  const wrongPassword = await request(url, "/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: registration.email, password: "incorrect" }),
  });
  assert.equal(wrongPassword.status, 401);

  const unknownEmail = await request(url, "/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "unknown@example.com", password: registration.password }),
  });
  assert.equal(unknownEmail.status, 401);
});

test("current-user endpoint requires a valid JWT and never exposes a password hash", async () => {
  const { url } = await createTestServer();
  const registrationResponse = await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(registration),
  });
  const userId = registrationResponse.body.user.user_id;

  assert.equal((await request(url, "/api/auth/me")).status, 401);
  assert.equal((await request(url, "/api/auth/me", {
    headers: { authorization: "Bearer invalid-token" },
  })).status, 401);

  const expiredToken = jwt.sign({ userId, role: "CUSTOMER" }, JWT_SECRET, { expiresIn: -1 });
  assert.equal((await request(url, "/api/auth/me", {
    headers: { authorization: `Bearer ${expiredToken}` },
  })).status, 401);

  const validToken = jwt.sign({ userId, role: "CUSTOMER" }, JWT_SECRET, { expiresIn: "1h" });
  const currentUser = await request(url, "/api/auth/me", {
    headers: { authorization: `Bearer ${validToken}` },
  });
  assert.equal(currentUser.status, 200);
  assert.equal(currentUser.body.user.email, registration.email);
  assert.equal(currentUser.body.user.password_hash, undefined);

  const absentUserToken = jwt.sign({ userId: "a8a2f05f-9a1c-4548-b668-0e2d2e5f8cc1", role: "CUSTOMER" }, JWT_SECRET, { expiresIn: "1h" });
  assert.equal((await request(url, "/api/auth/me", {
    headers: { authorization: `Bearer ${absentUserToken}` },
  })).status, 404);
});

test("role middleware permits allowed roles and rejects unauthenticated or unauthorized requests", () => {
  function response() {
    return {
      statusCode: null,
      body: null,
      status(code) { this.statusCode = code; return this; },
      json(body) { this.body = body; return this; },
    };
  }

  const adminOnly = requireRole("ADMIN");
  const missingAuthResponse = response();
  adminOnly({}, missingAuthResponse, () => assert.fail("next must not run"));
  assert.equal(missingAuthResponse.statusCode, 401);

  const customerResponse = response();
  adminOnly({ user: { role: "CUSTOMER" } }, customerResponse, () => assert.fail("next must not run"));
  assert.equal(customerResponse.statusCode, 403);

  let called = false;
  adminOnly({ user: { role: "ADMIN" } }, response(), () => { called = true; });
  assert.equal(called, true);
});

test("admin can list pending couriers and approve or reject them", async () => {
  const { url } = await createTestServer();

  // Register two courier accounts.
  const firstCourier = await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      ...registration,
      email: "courier1@example.com",
      role: "COURIER",
    }),
  });

  const secondCourier = await request(url, "/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      ...registration,
      email: "courier2@example.com",
      role: "COURIER",
    }),
  });

  assert.equal(firstCourier.status, 201);
  assert.equal(secondCourier.status, 201);
  assert.equal(firstCourier.body.user.approval_status, "PENDING");

  const firstCourierId = firstCourier.body.user.user_id;
  const secondCourierId = secondCourier.body.user.user_id;

  // Create tokens for an admin and a customer.
  const adminToken = jwt.sign(
    { userId: "admin-test-id", role: "ADMIN" },
    JWT_SECRET,
    { expiresIn: "1h" },
  );

  const customerToken = jwt.sign(
    { userId: "customer-test-id", role: "CUSTOMER" },
    JWT_SECRET,
    { expiresIn: "1h" },
  );

  const pendingUrl = "/api/auth/admin/couriers/pending";

  // Requests without authentication must be rejected.
  assert.equal((await request(url, pendingUrl)).status, 401);

  // Customers must not access the admin endpoint.
  const customerRequest = await request(url, pendingUrl, {
    headers: { authorization: `Bearer ${customerToken}` },
  });
  assert.equal(customerRequest.status, 403);

  // Admin can retrieve pending couriers.
  const pendingResponse = await request(url, pendingUrl, {
    headers: { authorization: `Bearer ${adminToken}` },
  });

  assert.equal(pendingResponse.status, 200);
  assert.equal(pendingResponse.body.count, 2);
  assert.equal(pendingResponse.body.couriers.length, 2);
  assert.equal(
    pendingResponse.body.couriers[0].password_hash,
    undefined,
  );

  const approvalUrl = (id) =>
    `/api/auth/admin/couriers/${id}/approval`;

  // Invalid approval status must be rejected.
  const invalidApproval = await request(
    url,
    approvalUrl(secondCourierId),
    {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: "INVALID" }),
    },
  );
  assert.equal(invalidApproval.status, 400);

  // Admin approves the first courier.
  const approved = await request(
    url,
    approvalUrl(firstCourierId),
    {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: "APPROVED" }),
    },
  );

  assert.equal(approved.status, 200);
  assert.equal(approved.body.user.approval_status, "APPROVED");

  // The same courier cannot be reviewed a second time.
  const repeatedApproval = await request(
    url,
    approvalUrl(firstCourierId),
    {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: "REJECTED" }),
    },
  );
  assert.equal(repeatedApproval.status, 404);

  // Admin rejects the second courier.
  const rejected = await request(
    url,
    approvalUrl(secondCourierId),
    {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: "REJECTED" }),
    },
  );

  assert.equal(rejected.status, 200);
  assert.equal(rejected.body.user.approval_status, "REJECTED");

  // No pending couriers should remain.
  const remaining = await request(url, pendingUrl, {
    headers: { authorization: `Bearer ${adminToken}` },
  });

  assert.equal(remaining.status, 200);
  assert.equal(remaining.body.count, 0);
});