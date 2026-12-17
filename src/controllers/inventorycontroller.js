const sendResponse = require("../utils/apiresponse");
const inventoryService = require("../services/inventoryService");

// Services throw HttpError for expected failures (403, 404, 409). Express 5 passes
// rejected async handlers to the global error handler, so no try/catch is needed here.

const createListing = async (req, res) => {
  const listing = await inventoryService.createListing(req.user.id, req.validated.body);
  return sendResponse(res, 201, "Product added to your inventory", listing);
};

const listOwnListings = async (req, res) => {
  const result = await inventoryService.listOwnListings(req.user.id, req.validated.query);
  return sendResponse(res, 200, "Inventory retrieved successfully", result);
};

const updateListing = async (req, res) => {
  const listing = await inventoryService.updateListing(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  return sendResponse(res, 200, "Listing updated successfully", listing);
};

const addBatch = async (req, res) => {
  const batch = await inventoryService.addBatch(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  return sendResponse(res, 201, "Batch added successfully", batch);
};

const listBatches = async (req, res) => {
  const batches = await inventoryService.listBatches(req.user.id, req.validated.params.id);
  return sendResponse(res, 200, "Batches retrieved successfully", batches);
};

const updateBatch = async (req, res) => {
  const { id, batchId } = req.validated.params;
  const batch = await inventoryService.updateBatch(req.user.id, id, batchId, req.validated.body);
  return sendResponse(res, 200, "Batch updated successfully", batch);
};

module.exports = {
  createListing,
  listOwnListings,
  updateListing,
  addBatch,
  listBatches,
  updateBatch,
};
