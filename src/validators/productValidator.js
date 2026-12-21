const { z } = require("zod");
const {
  PRESCRIPTION_CLASSES,
  DOSAGE_FORMS,
} = require("../constants/productConstants");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const productBody = z.object({
  genericName: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(100).optional(),
  dosageFormLabel: z.string().trim().min(1).max(100).optional(),
  brandName: z.string().trim().min(1).max(120).optional(),
  strength: z.string().trim().min(1).max(60),
  dosageForm: z.enum(DOSAGE_FORMS),
  packSize: z.string().trim().min(1).max(60),
  manufacturer: z.string().trim().min(2).max(120),
  nafdacNumber: z.string().trim().min(1).max(40).optional(),
  sourceReferencePriceNgn: z.number().min(0).optional(),
  sourceEntry: z.number().int().min(1).max(73).optional(),
  reviewRequired: z.boolean().optional(),
  reviewNotes: z.string().max(500).optional(),
  prescriptionClass: z.enum(PRESCRIPTION_CLASSES),
});

const createProductSchema = z.object({
  body: productBody.strict(),
});

const updateProductSchema = z.object({
  params: z.object({ id: objectId }),
  body: productBody
    .partial()
    .extend({ isActive: z.boolean().optional() })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "Provide at least one field to update",
    }),
});

const productIdSchema = z.object({
  params: z.object({ id: objectId }),
});

const listProductsSchema = z.object({
  query: z.object({
    search: z.string().trim().min(1).max(100).optional(),
    prescriptionClass: z.enum(PRESCRIPTION_CLASSES).optional(),
    dosageForm: z.enum(DOSAGE_FORMS).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productIdSchema,
  listProductsSchema,
};
