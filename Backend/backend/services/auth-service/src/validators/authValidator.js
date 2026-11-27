const { z } = require("zod");

const registrationSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(255),
    email: z.string().trim().email("A valid email is required").max(255),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+() -]{7,50}$/, "A valid phone number is required"),
    password: z.string().min(8, "Password must be at least 8 characters").max(128),

    // Public registration supports customers and couriers only.
    role: z.enum(["CUSTOMER", "COURIER"]).default("CUSTOMER"),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email("A valid email is required").max(255),
    password: z.string().min(1, "Password is required").max(128),
  })
  .strict();

function parseRequest(schema, body) {
  const result = schema.safeParse(body);

  if (!result.success) {
    const error = new Error("Invalid request data");
    error.statusCode = 400;
    error.details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw error;
  }

  return result.data;
}

function validateRegistration(body) {
  return parseRequest(registrationSchema, body);
}

function validateLogin(body) {
  return parseRequest(loginSchema, body);
}

module.exports = { validateRegistration, validateLogin };
