const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(validations) {
  return async (req, res, next) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) return next();

    const details = errors.array().map((error) => ({ field: error.path, message: error.msg }));
    next(ApiError.badRequest('Validation failed', 'VALIDATION_ERROR', details));
  };
}

module.exports = validate;
