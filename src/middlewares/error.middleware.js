const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

// eslint-disable-next-line no-unused-vars
function errorMiddleware(err, req, res, next) {
  const isApiError = err instanceof ApiError;
  const statusCode = isApiError ? err.statusCode : 500;
  const errorCode = isApiError ? err.errorCode : 'INTERNAL_SERVER_ERROR';
  const message = isApiError ? err.message : 'Something went wrong';

  if (!isApiError) {
    logger.error('Unexpected error', { message: err.message, stack: err.stack });
  }

  const response = { success: false, message, error: errorCode };
  if (isApiError && err.details) response.details = err.details;

  res.status(statusCode).json(response);
}

module.exports = errorMiddleware;
