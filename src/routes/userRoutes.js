const express = require("express");

const authenticate = require("../middleware/authenticate");
const userController = require("../controllers/usercontroller");
const validate = require("../middleware/validate");
const { updateProfileSchema } = require("../validators/userValidator");

const router = express.Router();

router.get("/me", authenticate, userController.getMyProfile);

router.patch(
  "/me",
  authenticate,
  validate(updateProfileSchema),
  userController.updateMyProfile
);

module.exports = router;
