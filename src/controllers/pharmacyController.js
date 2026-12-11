
const Pharmacy = require("../models/pharmacy");
const sendResponse = require("../utils/apiresponse");

// Register a new pharmacy
const registerPharmacy = async (req, res, next) => {
  try {
    const {
      pharmacyName,
      address,
      state,
      lga,
      latitude,
      longitude,
      contactNumber,
      email,
      pcnRegistrationNumber,
      superintendentPharmacist,
    } = req.body;

    const pharmacy = await Pharmacy.create({
      pharmacyName,
      owner: req.user.id,
      address,
      state,
      lga,
      latitude,
      longitude,
      contactNumber,
      email,
      pcnRegistrationNumber,
      superintendentPharmacist,
    });

    return sendResponse(
      res,
      201,
      "Pharmacy registered successfully",
      pharmacy
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerPharmacy,
};
