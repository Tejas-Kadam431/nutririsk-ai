const env = require("../config/env");

function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;

  const payload = {
    success: false,
    message: err.message || "Internal Server Error",
  };

  if (err.details) payload.details = err.details;

  if (env.NODE_ENV !== "production") {
    payload.stack = err.stack;
  }

  res.status(status).json(payload);
}

module.exports = errorHandler;
