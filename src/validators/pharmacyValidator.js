
const { z } = require("zod");

const pharmacyRegistrationSchema = z.object({
  pharmacyName: z.string().trim().min(2, "Pharmacy name is required"),

  address: z.string().trim().min(5, "Address is required"),

  state: z.string().trim().min(2, "State is required"),

  lga: z.string().trim().min(2, "LGA is required"),

  latitude: z.number().min(-90).max(90).optional(),

  longitude: z.number().min(-180).max(180).optional(),

  contactNumber: z.string().trim().min(7, "Valid contact number is required"),

  email: z.string().email("Invalid email address").optional(),

  pcnRegistrationNumber: z
    .string()
    .trim()
    .min(1, "PCN registration number is required"),

  superintendentPharmacist: z.object({
    fullName: z.string().trim().min(2),
    registrationNumber: z.string().trim().min(1),
    phoneNumber: z.string().trim().min(7),
    email: z.string().email().optional(),
  }).strict(),
  
}).strict().refine(
  (data) =>
    (data.latitude === undefined && data.longitude === undefined) ||
    (data.latitude !== undefined && data.longitude !== undefined),
  {
    message: "Latitude and longitude must be provided together",
    path: ["latitude"],
  }
);

module.exports = { pharmacyRegistrationSchema };
