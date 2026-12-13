const sendResponse = require("../utils/apiresponse");
const discoveryService = require("../services/discoveryService");

const searchMedicines = async (req, res) => {
  const result = await discoveryService.searchMedicines(req.validated.query);
  return sendResponse(res, 200, "Medicines retrieved successfully", result);
};

const comparePharmaciesForProduct = async (req, res) => {
  const result = await discoveryService.comparePharmaciesForProduct(
    req.validated.params.productId,
    req.validated.query
  );
  return sendResponse(res, 200, "Pharmacy prices retrieved successfully", result);
};

const discoverPharmacies = async (req, res) => {
  const result = await discoveryService.discoverPharmacies(req.validated.query);
  return sendResponse(res, 200, "Pharmacies retrieved successfully", result);
};

module.exports = {
  searchMedicines,
  comparePharmaciesForProduct,
  discoverPharmacies,
};
