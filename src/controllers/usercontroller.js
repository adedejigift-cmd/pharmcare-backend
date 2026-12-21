const User = require("../models/user");
const sendResponse = require("../utils/apiresponse");

const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
        "firstName lastName email phoneNumber role isVerified isActive createdAt"
    );

    if (!user) {
      return sendResponse(res, 404, "User not found");
    }

    return sendResponse(
      res,
      200,
      "Profile retrieved successfully",
      user
    );
  } catch (error) {
    next(error);
  }
};


const updateMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return sendResponse(res, 404, "User not found");
    }

    Object.assign(user, req.validated.body);

    await user.save();

    return sendResponse(
      res,
      200,
      "Profile updated successfully",
      {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      }
    );
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
    const [items, total] = await Promise.all([
      User.find().select("firstName lastName email phoneNumber role isVerified isActive createdAt")
        .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(),
    ]);
    return sendResponse(res, 200, "Users retrieved successfully", {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const setUserStatus = async (req, res, next) => {
  try {
    if (typeof req.body.isActive !== "boolean") {
      return sendResponse(res, 400, "isActive must be a boolean");
    }
    if (req.params.id === req.user.id && req.body.isActive === false) {
      return sendResponse(res, 400, "You cannot deactivate your own administrator account");
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true, runValidators: true }
    ).select("firstName lastName email role isVerified isActive createdAt");
    if (!user) return sendResponse(res, 404, "User not found");
    return sendResponse(res, 200, "User status updated successfully", user);
  } catch (error) {
    next(error);
  }
};


module.exports = { getMyProfile, updateMyProfile, listUsers, setUserStatus };
