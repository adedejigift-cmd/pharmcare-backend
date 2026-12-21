const { z } = require("zod");

const pharmacyBody = z.object({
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
  
}).strict();

const coordinatesTogether = (data) =>
  (data.latitude === undefined && data.longitude === undefined) ||
  (data.latitude !== undefined && data.longitude !== undefined);

const pharmacyRegistrationSchema = pharmacyBody.refine(
  coordinatesTogether,
  {
    message: "Latitude and longitude must be provided together",
    path: ["latitude"],
  }
);

const pharmacyUpdateSchema = pharmacyBody.partial().refine(
  (data) =>
    Object.keys(data).length > 0 && coordinatesTogether(data),
  {
    message: "Provide at least one field, and provide latitude and longitude together",
    path: ["latitude"],
  }
);

module.exports = {
  pharmacyRegistrationSchema,
  pharmacyUpdateSchema,
};