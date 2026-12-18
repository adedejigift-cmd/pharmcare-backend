const authService = require("../services/authServices");
const sendResponse = require("../utils/apiresponse");

const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.validated.body);

    const message = result.emailSent
    ? "Registration successful. Please check your email to verify your account."
    : "Registration successful, but we couldn't send your verification email. Please use resend verification option.";

    return sendResponse(
      res,
      201,
      message,
      result
    );
  } catch (error) {
    if (error.code === 11000) {
      error.statusCode = 409;
      error.message = "Email is already registered";
    }

    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.validated.body);

    return sendResponse(
      res,
      200,
      "Login successful",
      result
    );
  } catch (error) {
    next(error);
  }
};


const verifyEmail = async (req, res, next) => {
  try {
    const result = await authService.verifyEmail(req.query.token);

    return sendResponse(
      res,
      200,
      "Email verified successfully. You can now log in.",
      result
    );
  } catch (error) {
    next(error);
  }
};


const resendVerification = async (req, res, next) => {
  try {
    const result = await authService.resendVerificationEmail(
      req.validated.body.email
    );

    return sendResponse(
      res,
      200,
      "If the account is eligible, a verification email will be sent.",
      result
    );
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    await authService.requestPasswordReset(req.validated.body.email);
    return sendResponse(res, 200, "If the account is eligible, a password reset email will be sent");
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetPassword(
      req.validated.body.token,
      req.validated.body.password
    );
    return sendResponse(res, 200, "Password reset successfully", result);
  } catch (error) {
    next(error);
  }
};


module.exports = {
    register,
    login,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
};
