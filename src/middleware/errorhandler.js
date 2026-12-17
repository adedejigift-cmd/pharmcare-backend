const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);

  }
  
  const statusCode = err.statusCode || 500;

  console.error(err.stack || err.message);

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
  });
};

module.exports = errorHandler;

