const pool = require("../config/db");

const userColumns = `
  user_id,
  name,
  email,
  phone,
  password_hash,
  role,
  approval_status
`;

async function findByEmail(email) {
  const result = await pool.query(
    `SELECT ${userColumns} FROM users WHERE email = $1`,
    [email],
  );

  return result.rows[0] || null;
}

async function findById(userId) {
  const result = await pool.query(
    `SELECT ${userColumns} FROM users WHERE user_id = $1`,
    [userId],
  );

  return result.rows[0] || null;
}

async function createUser(userData) {
  const result = await pool.query(
    `INSERT INTO users (
      user_id, name, email, phone, password_hash, role, approval_status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING ${userColumns}`,
    [
      userData.user_id,
      userData.name,
      userData.email,
      userData.phone,
      userData.password_hash,
      userData.role,
      userData.approval_status,
    ],
  );

  return result.rows[0];
}

// Get courier accounts that are waiting for admin approval.
async function findPendingCouriers() {
  const result = await pool.query(
    `SELECT ${userColumns}
     FROM users
     WHERE role = 'COURIER'
       AND approval_status = 'PENDING'
     ORDER BY name ASC`,
  );

  return result.rows;
}

// Update approval status, but only for an existing courier account.
async function updateCourierApproval(userId, status) {
  const result = await pool.query(
    `UPDATE users
     SET approval_status = $2
     WHERE user_id = $1
     AND role = 'COURIER'
     AND approval_status = 'PENDING'
     RETURNING ${userColumns}`,
    [userId, status],
  );

  return result.rows[0] || null;
}

module.exports = {
  findByEmail,
  findById,
  createUser,
  findPendingCouriers,
  updateCourierApproval,
};