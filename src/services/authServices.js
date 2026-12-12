const bcrypt = require("bcryptjs");
const User = require("../models/user");
const { generateToken } = require("./authService");
const crypto = require("crypto");
const { sendVerificationEmail } = require("./emailService");


const registerUser = async (userData) => {
    const { firstName, lastName, email, phoneNumber, password } = userData;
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
        verificationToken:hashedToken,
        verificationTokenExpires,
    });

    const verificationUrl = `${process.env.API_BASE_URL}/api/auth/verify-email?token=${verificationToken}`

    await sendVerificationEmail(user.email, verificationUrl);


    return {
        user: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        },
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

  if (!user.isActive) {
    const error = new Error("Your account is inactive");
    error.statusCode = 403;
    throw error;
  }


  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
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

  if (!user || user.isVerified) {
    return{};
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

  const verificationUrl = `${process.env.API_BASE_URL}/api/auth/verify-email?token=${verificationToken}`;

  console.log("Verification URL generated:", verificationUrl);

  await sendVerificationEmail(user.email, verificationUrl);

  return {};
};

module.exports = {
    registerUser,
    verifyEmail,
    loginUser,
    resendVerificationEmail
};
