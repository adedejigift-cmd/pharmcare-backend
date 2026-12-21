const mongoose = require("mongoose");
const {
  PRESCRIPTION_CLASSES,
  DOSAGE_FORMS,
} = require("../constants/productConstants");

const productSchema = new mongoose.Schema(
  {
    genericName: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    dosageFormLabel: { type: String, trim: true },
    brandName: { type: String, trim: true },
    strength: { type: String, required: true, trim: true }, // e.g. "500 mg"
    dosageForm: { type: String, required: true, enum: DOSAGE_FORMS },
    packSize: { type: String, required: true, trim: true }, // e.g. "10 tablets"
    manufacturer: { type: String, required: true, trim: true },
    nafdacNumber: { type: String, trim: true, uppercase: true }, // where applicable
    // Reference price copied from the source catalogue; never used as a pharmacy selling price.
    sourceReferencePriceNgn: { type: Number, min: 0 },
    sourceEntry: { type: Number, min: 1, max: 73 },
    reviewRequired: { type: Boolean, default: false },
    reviewNotes: { type: String, trim: true },
    prescriptionClass: {
      type: String,
      required: true,
      enum: PRESCRIPTION_CLASSES,
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // last admin to change it
  },
  { timestamps: true }
);

// One catalogue record per exact product, so price comparison only
// ever compares equivalent products. Case-insensitive.
productSchema.index(
  {
    genericName: 1,
    brandName: 1,
    strength: 1,
    dosageForm: 1,
    packSize: 1,
    manufacturer: 1,
  },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

productSchema.index({ genericName: 1 });
productSchema.index({ brandName: 1 });

module.exports = mongoose.model("Product", productSchema);
