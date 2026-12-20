const express = require("express");
const sendResponse = require("../utils/apiresponse");
const { callIntelligence } = require("../services/intelligenceService");

const router = express.Router();

router.get("/health", async (req, res) => {
  const result = await callIntelligence("/health");
  return sendResponse(res, 200, "Intelligence service is connected", result);
});

router.post("/verify-drug", async (req, res) => {
  const nrn = typeof req.body.nrn === "string" ? req.body.nrn.trim() : "";
  const productName = typeof req.body.productName === "string" ? req.body.productName.trim() : undefined;
  if (!nrn) return sendResponse(res, 400, "NAFDAC registration number is required");
  const result = await callIntelligence("/verify-drug", {
    method: "POST",
    body: JSON.stringify({ nrn, product_name: productName }),
  });
  return sendResponse(res, 200, "Catalog snapshot check completed", result);
});

router.get("/market-insights", async (req, res) => {
  const result = await callIntelligence("/market-insights");
  return sendResponse(res, 200, "Market insights retrieved successfully", result);
});

module.exports = router;
