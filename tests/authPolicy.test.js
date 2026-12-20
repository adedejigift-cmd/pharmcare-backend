const test = require("node:test");
const assert = require("node:assert/strict");
const { EMAIL_VERIFICATION_REQUIRED } = require("../src/config/authPolicy");

test("email verification remains optional for account access", () => {
  assert.equal(EMAIL_VERIFICATION_REQUIRED, false);
});
