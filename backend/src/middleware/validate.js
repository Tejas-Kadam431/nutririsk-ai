const ApiError = require("../utils/ApiError");

function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      }));
      return next(new ApiError(400, "Validation failed", details));
    }

    // replace with parsed (coerced) values if you use z.coerce.*
    req.validated = result.data;
    next();
  };
}

module.exports = validate;
