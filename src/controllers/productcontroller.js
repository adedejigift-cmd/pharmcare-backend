const sendResponse = require("../utils/apiresponse");
const productService = require("../services/productService");

const DUPLICATE_MESSAGE = "This product already exists in the catalogue";

const createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(
      req.validated.body,
      req.user.id
    );
    return sendResponse(res, 201, "Product created successfully", product);
  } catch (error) {
    if (error.code === 11000) return sendResponse(res, 409, DUPLICATE_MESSAGE);
    throw error;
  }
};

const listProducts = async (req, res) => {
  const result = await productService.listProducts(req.validated.query);
  return sendResponse(res, 200, "Products retrieved successfully", result);
};

const getProduct = async (req, res) => {
  const product = await productService.getProductById(req.validated.params.id);
  if (!product) return sendResponse(res, 404, "Product not found");
  return sendResponse(res, 200, "Product retrieved successfully", product);
};

const updateProduct = async (req, res) => {
  try {
    const product = await productService.updateProduct(
      req.validated.params.id,
      req.validated.body,
      req.user.id
    );
    if (!product) return sendResponse(res, 404, "Product not found");
    return sendResponse(res, 200, "Product updated successfully", product);
  } catch (error) {
    if (error.code === 11000) return sendResponse(res, 409, DUPLICATE_MESSAGE);
    throw error;
  }
};

const deactivateProduct = async (req, res) => {
  const product = await productService.deactivateProduct(
    req.validated.params.id,
    req.user.id
  );
  if (!product) return sendResponse(res, 404, "Product not found");
  return sendResponse(res, 200, "Product deactivated successfully", product);
};

module.exports = {
  createProduct,
  listProducts,
  getProduct,
  updateProduct,
  deactivateProduct,
};
