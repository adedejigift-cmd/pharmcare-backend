const express = require("express");

const validate = require("../middleware/validate");
const discoveryController = require("../controllers/discoverycontroller");
const {
  searchMedicinesSchema,
  compareProductSchema,
  discoverPharmaciesSchema,
} = require("../validators/discoveryValidator");

const router = express.Router();

// All public: guests can browse and search without an account.
router.get("/medicines", validate(searchMedicinesSchema), discoveryController.searchMedicines);
router.get(
  "/medicines/:productId/pharmacies",
  validate(compareProductSchema),
  discoveryController.comparePharmaciesForProduct
);
router.get("/pharmacies", validate(discoverPharmaciesSchema), discoveryController.discoverPharmacies);
router.get("/pharmacies/:id", discoveryController.getPharmacy);

module.exports = router;
