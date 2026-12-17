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

router.post(
  "/register",
  validate(registerSchema),
  authController.register
);

router.post(
    "/login",
    validate(loginSchema),
    authController.login
);

router.get("/verify-email",
    validate(verifyEmailSchema),
    authController.verifyEmail
);

router.post(
  "/resend-verification",
  validate(resendVerificationSchema),
  authController.resendVerification
);

module.exports = router;
