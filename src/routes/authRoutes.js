const express = require("express");

const authController = require("../controllers/authcontroller");
const validate = require("../middleware/validate");
const {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendVerificationSchema,
} = require("../validators/authValidator");

const router = express.Router();

const {
  loginLimiter,
  resendVerificationLimiter,
} = require("../middleware/rateLimiter");

router.post(
  "/register",
  validate(registerSchema),
  authController.register
);

router.post(
    "/login",
    loginLimiter,
    validate(loginSchema),
    authController.login
);

router.get("/verify-email",
    validate(verifyEmailSchema),
    authController.verifyEmail
);

router.post(
  "/resend-verification",
  resendVerificationLimiter,
  validate(resendVerificationSchema),
  authController.resendVerification
);

module.exports = router;
