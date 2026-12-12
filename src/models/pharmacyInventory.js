const mongoose = require("mongoose");
const { LISTING_STATUSES } = require("../constants/inventoryConstants");

// One pharmacy's listing of one catalogue product (price + visibility).
// Stock is NOT stored here: it is worked out from unexpired InventoryBatch records,
// so availability never goes stale when a batch expires.
const pharmacyInventorySchema = new mongoose.Schema(
  {
    pharmacy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    price: { type: Number, required: true, min: 0 }, // NGN
    listingStatus: { type: String, enum: LISTING_STATUSES, default: "active" },
    // Updated when the price changes or a batch is added/changed.
    lastUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// A pharmacy can list a given product only once.
pharmacyInventorySchema.index({ pharmacy: 1, product: 1 }, { unique: true });
// Used by search: find all listings of a product.
pharmacyInventorySchema.index({ product: 1, listingStatus: 1 });

module.exports = mongoose.model("PharmacyInventory", pharmacyInventorySchema);
