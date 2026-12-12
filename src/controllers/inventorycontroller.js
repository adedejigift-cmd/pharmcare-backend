const sendResponse = require("../utils/apiresponse");
const inventoryService = require("../services/inventoryService");

// Turns service errors into API responses; anything unexpected goes to the global error handler.
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    if (error.statusCode) return sendResponse(res, error.statusCode, error.message);
    if (error.code === 11000) {
      return sendResponse(res, 409, "This already exists (duplicate product listing or batch number)");
    }
    throw error;
  }
};

const createListing = handle(async (req, res) => {
  const listing = await inventoryService.createListing(req.user.id, req.validated.body);
  return sendResponse(res, 201, "Product added to your inventory", listing);
});

const listOwnListings = handle(async (req, res) => {
  const result = await inventoryService.listOwnListings(req.user.id, req.validated.query);
  return sendResponse(res, 200, "Inventory retrieved successfully", result);
});

const updateListing = handle(async (req, res) => {
  const listing = await inventoryService.updateListing(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  return sendResponse(res, 200, "Listing updated successfully", listing);
});

const addBatch = handle(async (req, res) => {
  const batch = await inventoryService.addBatch(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  return sendResponse(res, 201, "Batch added successfully", batch);
});

const listBatches = handle(async (req, res) => {
  const batches = await inventoryService.listBatches(req.user.id, req.validated.params.id);
  return sendResponse(res, 200, "Batches retrieved successfully", batches);
});

const updateBatch = handle(async (req, res) => {
  const { id, batchId } = req.validated.params;
  const batch = await inventoryService.updateBatch(req.user.id, id, batchId, req.validated.body);
  return sendResponse(res, 200, "Batch updated successfully", batch);
});

module.exports = {
  createListing,
  listOwnListings,
  updateListing,
  addBatch,
  listBatches,
  updateBatch,
};
