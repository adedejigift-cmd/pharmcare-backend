const test = require("node:test");
const assert = require("node:assert/strict");
const { registerSchema, loginSchema } = require("../src/validators/authValidator");

const middlewareShape = (body) => ({ body, params: {}, query: {} });

test("register accepts the shared validation middleware request shape", () => {
  const result = registerSchema.safeParse(middlewareShape({
    firstName: "Ada",
    lastName: "Okafor",
    email: "ada@example.com",
    phoneNumber: "+2348012345678",
    password: "securepass123",
    accountType: "customer",
  }));

  assert.equal(result.success, true);
  assert.equal(result.data.body.email, "ada@example.com");
});

test("login accepts the shared validation middleware request shape", () => {
  const result = loginSchema.safeParse(middlewareShape({
    email: "ada@example.com",
    password: "securepass123",
  }));

  assert.equal(result.success, true);
});

test("auth request bodies remain strict", () => {
  const result = loginSchema.safeParse(middlewareShape({
    email: "ada@example.com",
    password: "securepass123",
    role: "admin",
  }));

  assert.equal(result.success, false);
  assert.match(result.error.issues[0].message, /Unrecognized key/);
});
