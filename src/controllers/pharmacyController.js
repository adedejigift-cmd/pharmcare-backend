const mongoose = require("mongoose");
const Pharmacy = require("../models/pharmacy");
const sendResponse = require("../utils/apiresponse");
const {
  pharmacyRegistrationSchema,
} = require("../validators/pharmacyValidator");
const { createAuditLog } = require("../services/auditLogService");

// Public response: hide sensitive verification documents.
const sanitizePharmacy = (pharmacy) => {
  const data = pharmacy.toObject();
  delete data.verificationDocuments;
  return data;
};

// Admin response: retain verification documents for review.
const adminPharmacyResponse = (pharmacy) => {
  return pharmacy.toObject();
};

const registerPharmacy = async (req, res, next) => {
  try {
    const validation = pharmacyRegistrationSchema.safeParse(req.body);

    if (!validation.success) {
      return sendResponse(
        res,
        400,
        "Validation failed",
        validation.error.flatten()
      );
    }

    const pharmacy = await Pharmacy.create({
      ...validation.data,
      owner: req.user.id,
    });

    return sendResponse(
      res,
      201,
      "Pharmacy registered successfully",
      sanitizePharmacy(pharmacy)
    );
  } catch (error) {
    next(error);
  }
};

const getPendingPharmacies = async (req, res, next) => {
  try {
    const pharmacies = await Pharmacy.find({
      verificationStatus: {
        $in: ["pending", "more_information_required"],
      },
    }).sort({ createdAt: 1 });

    return sendResponse(
      res,
      200,
      "Pending pharmacies retrieved successfully",
      pharmacies.map(adminPharmacyResponse)
    );
  } catch (error) {
    next(error);
  }
};

const approvePharmacy = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findById(req.params.id);

    if (!pharmacy) {
      return sendResponse(res, 404, "Pharmacy not found");
    }

    if (
      pharmacy.verificationStatus !== "pending" &&
      pharmacy.verificationStatus !== "more_information_required"
    ) {
      return sendResponse(
        res,
        400,
        "This pharmacy cannot be approved in its current status"
      );
    }

    pharmacy.verificationStatus = "verified";
    await pharmacy.save();

    await createAuditLog({
      actor: req.user.id,
      action: "PHARMACY_APPROVED",
      targetType: "Pharmacy",
      targetId: pharmacy._id,
      description: "Pharmacy application approved by admin",
    });

    return sendResponse(
      res,
      200,
      "Pharmacy approved successfully",
      sanitizePharmacy(pharmacy)
    );
  } catch (error) {
    next(error);
  }
};

const rejectPharmacy = async (req, res, next) => {
  try {
    const { reason } = req.body;

    if (typeof reason !== "string" || !reason.trim()) {
      return sendResponse(res, 400, "Rejection reason is required");
    }

    const pharmacy = await Pharmacy.findById(req.params.id);

    if (!pharmacy) {
      return sendResponse(res, 404, "Pharmacy not found");
    }

    if (
      pharmacy.verificationStatus === "verified" ||
      pharmacy.verificationStatus === "rejected"
    ) {
      return sendResponse(
        res,
        400,
        "This pharmacy cannot be rejected in its current status"
      );
    }

    pharmacy.verificationStatus = "rejected";
    await pharmacy.save();

    await createAuditLog({
      actor: req.user.id,
      action: "PHARMACY_REJECTED",
      targetType: "Pharmacy",
      targetId: pharmacy._id,
      description: reason.trim(),
    });

    return sendResponse(
      res,
      200,
      "Pharmacy rejected successfully",
      sanitizePharmacy(pharmacy)
    );
  } catch (error) {
    next(error);
  }
};

const requestMoreInformation = async (req, res, next) => {
  try {
    const { reason } = req.body;

    if (typeof reason !== "string" || !reason.trim()) {
      return sendResponse(res, 400, "Reason is required");
    }

    const pharmacy = await Pharmacy.findById(req.params.id);

    if (!pharmacy) {
      return sendResponse(res, 404, "Pharmacy not found");
    }

    if (
      pharmacy.verificationStatus === "verified" ||
      pharmacy.verificationStatus === "rejected"
    ) {
      return sendResponse(
        res,
        400,
        "This pharmacy cannot be updated in its current status"
      );
    }

    pharmacy.verificationStatus = "more_information_required";
    await pharmacy.save();

    await createAuditLog({
      actor: req.user.id,
      action: "PHARMACY_MORE_INFORMATION_REQUIRED",
      targetType: "Pharmacy",
      targetId: pharmacy._id,
      description: reason.trim(),
    });

    return sendResponse(
      res,
      200,
      "Additional information requested successfully",
      sanitizePharmacy(pharmacy)
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerPharmacy,
  getPendingPharmacies,
  approvePharmacy,
  rejectPharmacy,
  requestMoreInformation,
};
