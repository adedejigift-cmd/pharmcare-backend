const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const productController = require("../controllers/productcontroller");
const {
  createProductSchema,
  updateProductSchema,
  productIdSchema,
  listProductsSchema,
} = require("../validators/productValidator");

const router = express.Router();

// Who can manage the central catalogue is still waiting on a PM decision.
// Admin-only for now; change this one line if a catalogue manager role is added.
const CATALOGUE_ROLES = ["admin"];

// Public (guests can browse the catalogue)
router.get("/", validate(listProductsSchema), productController.listProducts);
router.get("/:id", validate(productIdSchema), productController.getProduct);

// Catalogue management
router.post(
  "/",
  authenticate,
  authorize(...CATALOGUE_ROLES),
  validate(createProductSchema),
  productController.createProduct
);
router.patch(
  "/:id",
  authenticate,
  authorize(...CATALOGUE_ROLES),
  validate(updateProductSchema),
  productController.updateProduct
);
router.delete(
  "/:id",
  authenticate,
  authorize(...CATALOGUE_ROLES),
  validate(productIdSchema),
  productController.deactivateProduct
);

module.exports = router;
