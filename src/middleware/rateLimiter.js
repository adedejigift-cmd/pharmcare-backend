const { ipKeyGenerator, rateLimit } = require("express-rate-limit");

const emailAndIpKey = (req) => {
  const email = String(req.body?.email || "anonymous").trim().toLowerCase();
  const requestIp = req.ip || req.socket?.remoteAddress;
  const ip = requestIp ? ipKeyGenerator(requestIp) : "unknown";
  return `${ip}:${email}`;
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: emailAndIpKey,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const resendVerificationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  keyGenerator: emailAndIpKey,
  message: {
    success: false,
    message: "Too many verification requests. Please try again later.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

// Password recovery must have an independent counter. Reusing the verification
// limiter locks a user out of recovery after they resend verification emails.
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: emailAndIpKey,
  message: {
    success: false,
    message: "Too many password reset requests. Please try again after 15 minutes.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

module.exports = {
  loginLimiter,
  resendVerificationLimiter,
  forgotPasswordLimiter,
};
