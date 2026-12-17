const sendResponse = require("../utils/apiresponse");
const productService = require("../services/productService");

// Services throw HttpError for expected failures (404, 409). Express 5 passes
// rejected async handlers to the global error handler, so no try/catch is needed here.

const createProduct = async (req, res) => {
  const product = await productService.createProduct(
    req.validated.body,
    req.user.id
  );
  return sendResponse(res, 201, "Product created successfully", product);
};

const listProducts = async (req, res) => {
  const result = await productService.listProducts(req.validated.query);
  return sendResponse(res, 200, "Products retrieved successfully", result);
};

const getProduct = async (req, res) => {
  const product = await productService.getProductById(req.validated.params.id);
  return sendResponse(res, 200, "Product retrieved successfully", product);
};

const updateProduct = async (req, res) => {
  const product = await productService.updateProduct(
    req.validated.params.id,
    req.validated.body,
    req.user.id
  );
  return sendResponse(res, 200, "Product updated successfully", product);
};

const deactivateProduct = async (req, res) => {
  const product = await productService.deactivateProduct(
    req.validated.params.id,
    req.user.id
  );
  return sendResponse(res, 200, "Product deactivated successfully", product);
};

module.exports = {
  createProduct,
  listProducts,
  getProduct,
  updateProduct,
  deactivateProduct,
};
