const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const express = require("express");
const {
  resendVerificationLimiter,
  forgotPasswordLimiter,
} = require("../src/middleware/rateLimiter");

test("verification and password recovery use independent counters", async (context) => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  app.post("/resend", resendVerificationLimiter, (_req, res) => res.json({ success: true }));
  app.post("/forgot", forgotPasswordLimiter, (_req, res) => res.json({ success: true }));

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const post = (path) => fetch(`http://127.0.0.1:${port}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Forwarded-For": "203.0.113.25",
    },
    body: JSON.stringify({ email: "recovery@example.com" }),
  });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    assert.equal((await post("/resend")).status, 200);
  }
  const blockedVerification = await post("/resend");
  assert.equal(blockedVerification.status, 429);

  // Exhausting verification must not consume password-reset attempts.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    assert.equal((await post("/forgot")).status, 200);
  }
  const blockedRecovery = await post("/forgot");
  assert.equal(blockedRecovery.status, 429);
  assert.equal(
    (await blockedRecovery.json()).message,
    "Too many password reset requests. Please try again after 15 minutes.",
  );
});
