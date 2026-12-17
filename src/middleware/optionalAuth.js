const jwt = require("jsonwebtoken");

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Allow guests to continue without authentication
  if (!authHeader) {
    req.user = null;
    return next();
  }

  // Reject incorrectly formatted authorization headers
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Invalid authorization format",
    });
  }

  try {
    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || !decoded.role) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token",
        });
    }

    req.user = {
        id: decoded.id,
        role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};

module.exports = optionalAuth;
