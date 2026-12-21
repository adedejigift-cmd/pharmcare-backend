
const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("../models/product");
const catalogue = require("../data/medicationCatalogue.json");

const seedCatalogue = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from your .env file");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  let created = 0;
  let alreadyPresent = 0;
  let skipped = 0;
  let failed = 0;
  
  for (const item of catalogue) {
    if (item.reviewRequired) {
      console.log(`Skipped entry ${item.sourceEntry}: requires review.`);
      skipped++;
      continue;
    }
    try {
      const {
        sourceEntry,
        sourcePriceNgn,
        sourcePrescriptionLabel,
        reviewRequired,
        reviewNotes,
        ...fields
      } = item;

      const filter = {
        genericName: fields.genericName || `Unverified source entry ${sourceEntry}`,
        brandName: fields.brandName || "",
        strength: fields.strength || "Unspecified",
        dosageForm: fields.dosageForm,
        packSize: fields.packSize || "Unspecified",
        manufacturer: fields.manufacturer || "Unspecified",
      };

      const safeFields = {
        ...fields,
        ...filter,
        sourceEntry,
        sourceReferencePriceNgn: sourcePriceNgn ?? undefined,
        reviewRequired: Boolean(reviewRequired),
        reviewNotes: reviewNotes || undefined,
        isActive: !reviewRequired,
      };

      const result = await Product.updateOne(
        filter,
        { $setOnInsert: safeFields },
        {
          upsert: true,
          collation: { locale: "en", strength: 2 },
        }
      );

      if (result.upsertedCount) {
        created++;
      } else {
        alreadyPresent++;
      }
    } catch (error) {
      failed++;
      console.error(`Failed to seed source entry ${item.sourceEntry}:`, error.message);
    }
  }

  console.log(`Created: ${created}`);
  console.log(`Already present: ${alreadyPresent}`);
  console.log(`Skipped for review: ${skipped}`);
  console.log(`Failed: ${failed}`);
};

seedCatalogue()
  .catch((error) => {
    console.error("Catalogue seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
