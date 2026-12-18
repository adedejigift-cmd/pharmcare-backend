const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },

    phoneNumber: {
      type: String,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
      minlength: [8, "Password must be at least 8 characters"],
    },

    role: {
      type: String,
      enum: ["customer", "pharmacy", "admin"],
      default: "customer",
      required: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verificationToken: {
        type: String,
        select: false,
        index:{sparse: true },
    },

    verificationTokenExpires: {
        type: Date,
        select: false,
    },

    passwordResetToken: {
      type: String,
      select: false,
      index: { sparse: true },
    },

    passwordResetTokenExpires: {
      type: Date,
      select: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
