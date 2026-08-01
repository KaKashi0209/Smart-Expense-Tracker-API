const ApiError = require('../utils/ApiError');

function notFoundMiddleware(req, res, next) {
  next(new ApiError(404, `Route ${req.originalUrl} not found`, 'ROUTE_NOT_FOUND'));
}

module.exports = notFoundMiddleware;
