
const validate = (schema) => {
  console.log("UPDATED VALIDATE MIDDLEWARE LOADED");
  return (req, res, next) => {
    const requestData = {};

    // Only pass the request properties expected by the schema.
    for (const key of Object.keys(schema.shape)) {
      if (key === "body") requestData.body = req.body;
      if (key === "params") requestData.params = req.params;
      if (key === "query") requestData.query = req.query;
    }

    console.log("VALIDATION DEBUG:", {
      schemaKeys: Object.keys(schema.shape),
      requestDataKeys: Object.keys(requestData),
    });
    const result = schema.safeParse(requestData);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req.validated = result.data;
    next();
  };
};

module.exports = validate;
