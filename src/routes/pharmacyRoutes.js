const express = require("express");
const router = express.Router();

const {
  registerPharmacy,
} = require("../controllers/pharmacyController");

// Register a new pharmacy
router.post("/register", registerPharmacy);

module.exports = router;