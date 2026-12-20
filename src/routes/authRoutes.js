const express = require("express");

const authController = require("../controllers/authcontroller");
const validate = require("../middleware/validate");
const {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendVerificationSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
} = require("../validators/authValidator");

const router = express.Router();

const {
  loginLimiter,
  resendVerificationLimiter,
  forgotPasswordLimiter,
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

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  authController.resetPassword
);

module.exports = router;
