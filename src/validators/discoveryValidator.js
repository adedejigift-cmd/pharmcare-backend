const { z } = require("zod");
const {
  PRESCRIPTION_CLASSES,
  DOSAGE_FORMS,
} = require("../constants/productConstants");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const paging = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
};

// Shared location filters: State/LGA and/or GPS coordinates with a radius.
const location = {
  state: z.string().trim().min(1).max(60).optional(),
  lga: z.string().trim().min(1).max(60).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().positive().max(200).default(10),
};

const hasBothCoordinates = (query) => (query.lat === undefined) === (query.lng === undefined);
const coordinatesMessage = { message: "Provide both lat and lng", path: ["lat"] };

const searchMedicinesSchema = z.object({
  query: z
    .object({
      q: z.string().trim().min(2).max(100),
      prescriptionClass: z.enum(PRESCRIPTION_CLASSES).optional(),
      dosageForm: z.enum(DOSAGE_FORMS).optional(),
      includeUnavailable: z
        .enum(["true", "false"])
        .default("false")
        .transform((value) => value === "true"),
      ...location,
      ...paging,
    })
    .refine(hasBothCoordinates, coordinatesMessage),
});

const compareProductSchema = z.object({
  params: z.object({ productId: objectId }),
  query: z
    .object({
      sortBy: z.enum(["price", "distance"]).default("price"),
      ...location,
      ...paging,
    })
    .refine(hasBothCoordinates, coordinatesMessage)
    .refine((query) => query.sortBy !== "distance" || query.lat !== undefined, {
      message: "Sorting by distance needs lat and lng",
      path: ["sortBy"],
    }),
});

const discoverPharmaciesSchema = z.object({
  query: z
    .object({
      ...location,
      ...paging,
    })
    .refine(hasBothCoordinates, coordinatesMessage),
});

module.exports = {
  searchMedicinesSchema,
  compareProductSchema,
  discoverPharmaciesSchema,
};
