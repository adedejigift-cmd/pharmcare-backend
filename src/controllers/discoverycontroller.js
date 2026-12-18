const sendResponse = require("../utils/apiresponse");
const discoveryService = require("../services/discoveryService");

const searchMedicines = async (req, res, next) => {
  try {
    const result = await discoveryService.searchMedicines(
      req.validated.query
    );

    return sendResponse(
      res,
      200,
      "Medicines retrieved successfully",
      result
    );
  } catch (error) {
    next(error);
  }
};

const comparePharmaciesForProduct = async (req, res, next) => {
  try {
  const result = await discoveryService.comparePharmaciesForProduct(
    req.validated.params.productId,
    req.validated.query
  );
  return sendResponse(
    res, 
    200, 
    "Pharmacy prices retrieved successfully", 
    result);
} catch (error) {
    next(error);
  }
};

const discoverPharmacies = async (req, res, next) => {
  try {
  const result = await discoveryService.discoverPharmacies(
    req.validated.query
  );
  return sendResponse(
    res, 
    200, 
    "Pharmacies retrieved successfully", 
    result);
  } catch (error) {
    next(error);
  }
};

const getPharmacy = async (req, res, next) => {
  try {
    const result = await discoveryService.getPharmacyById(req.params.id);
    return sendResponse(res, 200, "Pharmacy retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchMedicines,
  comparePharmaciesForProduct,
  discoverPharmacies,
  getPharmacy,
};
