require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/user");

const seedAdmin = async () => {
  try {
    const { ADMIN_FIRST_NAME, ADMIN_LAST_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } =
      process.env;

    if (!ADMIN_FIRST_NAME || !ADMIN_LAST_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Missing admin environment variables");
    }

    if (Buffer.byteLength(ADMIN_PASSWORD, "utf8") > 72) {
      throw new Error("Admin password cannot exceed 72 bytes");
    }

    await connectDB();

    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log("An account with this admin email already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    await User.create({
      firstName: ADMIN_FIRST_NAME,
      lastName: ADMIN_LAST_NAME,
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
      isVerified: true,
      isActive: true,
    });

    console.log("Admin account created successfully.");
  } catch (error) {
    console.error("Admin seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
