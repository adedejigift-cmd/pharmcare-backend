
const express = require("express");
const router = express.Router();

const {
  registerPharmacy,
  getPendingPharmacies,
  approvePharmacy,
  rejectPharmacy,
  requestMoreInformation,
} = require("../controllers/pharmacyController");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

// Pharmacy registration
router.post(
  "/register", 
  authenticate,
  authorize("pharmacy"),
  registerPharmacy
);

// Admin pharmacy review
router.get("/pending", authenticate, authorize("admin"), getPendingPharmacies);

router.patch("/:id/approve", authenticate, authorize("admin"), approvePharmacy);

router.patch("/:id/reject", authenticate, authorize("admin"), rejectPharmacy);

router.patch(
  "/:id/request-information",
  authenticate,
  authorize("admin"),
  requestMoreInformation
);

module.exports = router;
