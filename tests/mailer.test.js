const test = require("node:test");
const assert = require("node:assert/strict");
const { getTransporter, getMailerStatus } = require("../src/config/mailer");

test("mail transport has bounded SMTP timeouts", () => {
  const transporter = getTransporter();

  assert.equal(transporter.options.connectionTimeout, 10_000);
  assert.equal(transporter.options.greetingTimeout, 10_000);
  assert.equal(transporter.options.socketTimeout, 20_000);
  assert.equal(transporter.options.pool, true);
  assert.equal(getMailerStatus().state, "unchecked");
  assert.equal(getMailerStatus().errorCode, null);
});
