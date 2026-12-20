const bcrypt = require("bcryptjs");
const User = require("../models/user");
const { generateToken } = require("./tokenService");
const crypto = require("crypto");
const { sendVerificationEmail, sendPasswordResetEmail } = require("./emailService");
const { buildPublicAppUrl } = require("../utils/publicAppUrl");

const deliverEmailInBackground = (description, send) => {
  setImmediate(() => {
    Promise.resolve()
      .then(send)
      .catch((error) => console.error(`${description} delivery failed:`, error.message));
  });
};

const registerUser = async (userData) => {
    const {
        firstName,
        lastName,
        email,
        phoneNumber,
        password,
        accountType = "customer",
    } = userData;

    if (!["customer", "pharmacy"].includes(accountType)) {
        const error = new Error("Invalid account type");
        error.statusCode = 400;
        throw error;
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        const error = new Error("Password cannot exceed 72 bytes");
        error.statusCode = 400;
        throw error;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
        const error = new Error("Email is already registered");
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const verificationToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex");

    const verificationTokenExpires = new Date(Date.now() + 30 * 60 * 1000);

    const user = await User.create({
        firstName,
        lastName,
        email: normalizedEmail,
        phoneNumber,
        password: hashedPassword,
        role: accountType,
        verificationToken:hashedToken,
        verificationTokenExpires,
    });

    const verificationUrl = buildPublicAppUrl(`/verify-email?token=${verificationToken}`);

    let emailSent = true;

    try {
        await sendVerificationEmail(user.email, verificationUrl);
    } catch (error) {
        emailSent = false;
        console.error("Verification email delivery failed:", error.message);
    }

    return {
        user: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        },
        emailSent,
    };
};


const verifyEmail = async (token) => {
    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: new Date() },
  }).select("+verificationToken +verificationTokenExpires");

  if (!user) {
    const error = new Error("Invalid or expired verification link");
    error.statusCode = 400;
    throw error;
  }


  user.isVerified = true;


  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;

  await user.save();

  return {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    isVerified: user.isVerified,
  };
};



const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

   const isPasswordValid = await bcrypt.compare(
    password,
    user.password
);


  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error("Your account is inactive");
    error.statusCode = 403;
    throw error;
  }

  if (!user.isVerified) {
    const error = new Error("Please verify your email before logging in");
    error.statusCode = 403;
    throw error;
  }

  const token = generateToken(user);

  return {
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
    token,
  };
};


const resendVerificationEmail = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail });

  if (!user || user.isVerified || !user.isActive) {
    return{ emailSent: false };
  }

  const verificationToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const verificationTokenExpires = new Date(Date.now() + 30 * 60 * 1000);

  user.verificationToken = hashedToken;
  user.verificationTokenExpires = verificationTokenExpires;

  await user.save();

  const verificationUrl = buildPublicAppUrl(`/verify-email?token=${verificationToken}`);
  try {
    await sendVerificationEmail(user.email, verificationUrl);
    return { emailSent: true };
  } catch (error) {
    console.error("Verification email delivery failed:", error.message);
    return { emailSent: false };
  }
};

const requestPasswordReset = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.isActive) return { emailSent: false };

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  const resetUrl = buildPublicAppUrl(`/reset-password?token=${resetToken}`);
  // The public response is intentionally generic, so do not make the browser
  // wait for Gmail's SMTP handshake. The saved token is ready immediately and
  // delivery continues on the running Render process after the 200 response.
  deliverEmailInBackground("Password reset email", () => sendPasswordResetEmail(user.email, resetUrl));
  return { emailQueued: true };
};

const resetPassword = async (token, password) => {
  if (Buffer.byteLength(password, "utf8") > 72) {
    const error = new Error("Password cannot exceed 72 bytes");
    error.statusCode = 400;
    throw error;
  }
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetTokenExpires: { $gt: new Date() },
  }).select("+passwordResetToken +passwordResetTokenExpires +password");
  if (!user) {
    const error = new Error("Invalid or expired password reset link");
    error.statusCode = 400;
    throw error;
  }
  user.password = await bcrypt.hash(password, 12);
  user.passwordResetToken = undefined;
  user.passwordResetTokenExpires = undefined;
  await user.save();
  return { passwordReset: true };
};

module.exports = {
  registerUser,
  verifyEmail,
  loginUser,
  resendVerificationEmail,
  requestPasswordReset,
  resetPassword,
};
