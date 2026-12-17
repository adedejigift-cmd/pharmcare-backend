const { z } = require("zod");


const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .optional(),

    lastName: z.string()
      .trim()
      .min(2, "Last name must be at least 2 characters")
      .optional(),

    phoneNumber: z.string()
      .trim()
      .optional(),
  }).strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  }),
});

module.exports = { updateProfileSchema };
