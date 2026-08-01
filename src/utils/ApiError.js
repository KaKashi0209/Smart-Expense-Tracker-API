class ApiError extends Error {
  constructor(statusCode, message, errorCode, details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, errorCode = 'BAD_REQUEST', details) {
    return new ApiError(400, message, errorCode, details);
  }

  static notFound(message, errorCode = 'RESOURCE_NOT_FOUND') {
    return new ApiError(404, message, errorCode);
  }
}

module.exports = ApiError;
