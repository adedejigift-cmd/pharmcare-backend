const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const inventoryController = require("../controllers/inventorycontroller");
const {
  createInventorySchema,
  updateInventorySchema,
  listOwnInventorySchema,
  inventoryIdSchema,
  createBatchSchema,
  updateBatchSchema,
} = require("../validators/inventoryValidator");

const router = express.Router();

// Everything here is for the logged-in pharmacy; ownership is checked in the service.
router.use(authenticate, authorize("pharmacy"));

router.post("/", validate(createInventorySchema), inventoryController.createListing);
router.get("/mine", validate(listOwnInventorySchema), inventoryController.listOwnListings);
router.patch("/:id", validate(updateInventorySchema), inventoryController.updateListing);

router.post("/:id/batches", validate(createBatchSchema), inventoryController.addBatch);
router.get("/:id/batches", validate(inventoryIdSchema), inventoryController.listBatches);
router.patch(
  "/:id/batches/:batchId",
  validate(updateBatchSchema),
  inventoryController.updateBatch
);

module.exports = router;
