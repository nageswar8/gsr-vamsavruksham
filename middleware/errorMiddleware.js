function notFoundHandler(req, res) {
  res.status(404).json({ error: "Route not found" });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  const statusCode = error.statusCode || 500;
  const payload = {
    error: statusCode === 500 ? "Internal server error" : error.message,
  };

  if (process.env.NODE_ENV !== "production" && statusCode === 500) {
    payload.details = error.message;
  }

  console.error(error);
  res.status(statusCode).json(payload);
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
