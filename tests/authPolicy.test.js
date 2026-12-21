const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const { EMAIL_VERIFICATION_REQUIRED } = require("../src/config/authPolicy");
const User = require("../src/models/user");
const { loginUser } = require("../src/services/authServices");

test("email verification remains optional for account access", () => {
  assert.equal(EMAIL_VERIFICATION_REQUIRED, false);
});

test("an active unverified user can log in", async (context) => {
  const originalFindOne = User.findOne;
  const originalSecret = process.env.JWT_SECRET;
  context.after(() => {
    User.findOne = originalFindOne;
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });

  process.env.JWT_SECRET = "test-only-secret";
  const password = "OptionalVerification123!";
  const user = {
    _id: { toString: () => "507f1f77bcf86cd799439011" },
    firstName: "Ada",
    lastName: "Okafor",
    email: "ada@example.com",
    role: "customer",
    password: await bcrypt.hash(password, 4),
    isActive: true,
    isVerified: false,
  };
  User.findOne = () => ({ select: async () => user });

  const result = await loginUser({ email: user.email, password });

  assert.equal(result.user.isVerified, false);
  assert.equal(result.user.email, user.email);
  assert.equal(typeof result.token, "string");
});
