const { z } = require("zod");
const { LISTING_STATUSES } = require("../constants/inventoryConstants");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");
const price = z.number().positive().max(100000000);
const futureDate = z.coerce
  .date()
  .refine((d) => d.getTime() > Date.now(), { message: "Expiry date must be in the future" });
const quantity = z.number().int().min(0).max(1000000);

const createInventorySchema = z.object({
  body: z.object({
    productId: objectId,
    price,
  }),
});

const updateInventorySchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      price: price.optional(),
      listingStatus: z.enum(LISTING_STATUSES).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "Provide at least one field to update",
    }),
});

const listOwnInventorySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
});

const inventoryIdSchema = z.object({
  params: z.object({ id: objectId }),
});

const createBatchSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    batchNumber: z.string().trim().min(1).max(60),
    expiryDate: futureDate,
    quantity,
  }),
});

const updateBatchSchema = z.object({
  params: z.object({ id: objectId, batchId: objectId }),
  body: z
    .object({
      expiryDate: futureDate.optional(),
      quantity: quantity.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "Provide at least one field to update",
    }),
});

module.exports = {
  createInventorySchema,
  updateInventorySchema,
  listOwnInventorySchema,
  inventoryIdSchema,
  createBatchSchema,
  updateBatchSchema,
};
