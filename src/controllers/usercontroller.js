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


module.exports = { getMyProfile, updateMyProfile };
