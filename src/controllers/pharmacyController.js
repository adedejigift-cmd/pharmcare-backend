const mongoose = require("mongoose");
const Pharmacy = require("../models/pharmacy");
const sendResponse = require("../utils/apiresponse");
const {
  pharmacyRegistrationSchema,
  pharmacyUpdateSchema,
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

    const existing = await Pharmacy.findOne({ owner: req.user.id });
    if (existing) {
      return sendResponse(res, 409, "A pharmacy profile already exists for this account");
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

const getMyPharmacy = async (req, res, next) => {
  try {
    const pharmacy = await Pharmacy.findOne({ owner: req.user.id });
    if (!pharmacy) return sendResponse(res, 404, "Pharmacy profile not found");
    return sendResponse(res, 200, "Pharmacy profile retrieved successfully", sanitizePharmacy(pharmacy));
  } catch (error) {
    next(error);
  }
};

const updateMyPharmacy = async (req, res, next) => {
  try {
    const validation = pharmacyUpdateSchema.safeParse(req.body);
    if (!validation.success) {
      return sendResponse(res, 400, "Validation failed", validation.error.flatten());
    }
    const sensitiveFields = [
      "pharmacyName",
      "address",
      "state",
      "lga",
      "pcnRegistrationNumber",
      "superintendentPharmacist",
    ];
    const update = { ...validation.data };
    if (sensitiveFields.some((field) => Object.hasOwn(validation.data, field))) {
      update.verificationStatus = "pending";
    }
    const pharmacy = await Pharmacy.findOneAndUpdate(
      { owner: req.user.id },
      update,
      { new: true, runValidators: true }
    );
    if (!pharmacy) return sendResponse(res, 404, "Pharmacy profile not found");
    return sendResponse(res, 200, "Pharmacy profile updated successfully", sanitizePharmacy(pharmacy));
  } catch (error) {
    next(error);
  }
};

const listPharmacies = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
    const filter = req.query.status ? { verificationStatus: req.query.status } : {};
    const [items, total] = await Promise.all([
      Pharmacy.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Pharmacy.countDocuments(filter),
    ]);
    return sendResponse(res, 200, "Pharmacies retrieved successfully", {
      items: items.map(adminPharmacyResponse),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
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
  let session;
  let pharmacy;

  try {
    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      pharmacy = await Pharmacy.findById(req.params.id).session(session);

      if (!pharmacy) {
        const error = new Error("Pharmacy not found");
        error.statusCode = 404;
        throw error;
      }

      if (
        pharmacy.verificationStatus !== "pending" &&
        pharmacy.verificationStatus !== "more_information_required"
      ) {
        const error = new Error(
          "This pharmacy cannot be approved in its current status"
        );
        error.statusCode = 400;
        throw error;
      }

      pharmacy.verificationStatus = "verified";
      await pharmacy.save({ session });

      await createAuditLog(
        {
          actor: req.user.id,
          action: "PHARMACY_APPROVED",
          targetType: "Pharmacy",
          targetId: pharmacy._id,
          description: "Pharmacy application approved by admin",
        },
        session
      );
    });

    return sendResponse(
      res,
      200,
      "Pharmacy approved successfully",
      sanitizePharmacy(pharmacy)
    );
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 400) {
      return sendResponse(res, error.statusCode, error.message);
    }
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const rejectPharmacy = async (req, res, next) => {
  let session;
  let pharmacy;

  try {
    const { reason } = req.body;

    if (typeof reason !== "string" || !reason.trim()) {
      return sendResponse(res, 400, "Rejection reason is required");
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      pharmacy = await Pharmacy.findById(req.params.id).session(session);

      if (!pharmacy) {
        const error = new Error("Pharmacy not found");
        error.statusCode = 404;
        throw error;
      }

      if (
        pharmacy.verificationStatus === "verified" ||
        pharmacy.verificationStatus === "rejected"
      ) {
        const error = new Error(
          "This pharmacy cannot be rejected in its current status"
        );
        error.statusCode = 400;
        throw error;
      }

      pharmacy.verificationStatus = "rejected";
      await pharmacy.save({ session });

      await createAuditLog(
        {
          actor: req.user.id,
          action: "PHARMACY_REJECTED",
          targetType: "Pharmacy",
          targetId: pharmacy._id,
          description: reason.trim(),
        },
        session
      );
    });

    return sendResponse(
      res,
      200,
      "Pharmacy rejected successfully",
      sanitizePharmacy(pharmacy)
    );
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 400) {
      return sendResponse(res, error.statusCode, error.message);
    }

    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const requestMoreInformation = async (req, res, next) => {
  let session;
  let pharmacy;

  try {
    const { reason } = req.body;

    if (typeof reason !== "string" || !reason.trim()) {
      return sendResponse(res, 400, "Reason is required");
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      pharmacy = await Pharmacy.findById(req.params.id).session(session);

      if (!pharmacy) {
        const error = new Error("Pharmacy not found");
        error.statusCode = 404;
        throw error;
      }

      if (
        pharmacy.verificationStatus === "verified" ||
        pharmacy.verificationStatus === "rejected"
      ) {
        const error = new Error(
          "This pharmacy cannot be updated in its current status"
        );
        error.statusCode = 400;
        throw error;
      }

      pharmacy.verificationStatus = "more_information_required";
      await pharmacy.save({ session });

      await createAuditLog(
        {
          actor: req.user.id,
          action: "PHARMACY_MORE_INFORMATION_REQUIRED",
          targetType: "Pharmacy",
          targetId: pharmacy._id,
          description: reason.trim(),
        },
        session
      );
    });

    return sendResponse(
      res,
      200,
      "Additional information requested successfully",
      sanitizePharmacy(pharmacy)
    );
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 400) {
      return sendResponse(res, error.statusCode, error.message);
    }

    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  registerPharmacy,
  getMyPharmacy,
  updateMyPharmacy,
  listPharmacies,
  getPendingPharmacies,
  approvePharmacy,
  rejectPharmacy,
  requestMoreInformation,
};
