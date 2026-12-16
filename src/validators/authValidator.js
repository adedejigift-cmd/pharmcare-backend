const { z } = require("zod");

const registerSchema = z.object({
  body: z.object({
    firstName: z.string()
      .trim()
      .min(2, "First name must be at least 2 characters"),

    lastName: z.string()
      .trim()
      .min(2, "Last name must be at least 2 characters"),

    email: z.string()
      .trim()
      .email("Please provide a valid email address"),

    phoneNumber: z.string()
      .trim()
      .optional(),

    password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
  }).strict(),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string()
      .trim()
      .email("Please provide a valid email address"),

    password: z.string()
      .min(1, "Password is required"),
  }),
});

const verifyEmailSchema = z.object({
  query: z.object({
    token: z.string().min(1, "Verification token is required"),
  }),
});


const resendVerificationSchema = z.object({
  body: z.object({
    email: z.string()
      .trim()
      .toLowerCase()
      .email("Please provide a valid email address"),
  }),
});


module.exports = {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendVerificationSchema,
};
