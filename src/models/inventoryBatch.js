const mongoose = require("mongoose");

// Batch-level stock for a listing. Expired batches are excluded from availability.
const inventoryBatchSchema = new mongoose.Schema(
  {
    inventory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyInventory",
      required: true,
    },
    batchNumber: { type: String, required: true, trim: true },
    expiryDate: { type: Date, required: true },
    quantity: { type: Number, required: true, min: 0, validate: Number.isInteger },
  },
  { timestamps: true }
);

inventoryBatchSchema.index({ inventory: 1, batchNumber: 1 }, { unique: true });
inventoryBatchSchema.index({ inventory: 1, expiryDate: 1 });

module.exports = mongoose.model("InventoryBatch", inventoryBatchSchema);
