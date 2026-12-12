const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(
      new AppError(
        details[0]?.message || 'Request validation failed',
        400,
        'VALIDATION_ERROR',
        details
      )
    );
  }
  return next();
}

module.exports = { handleValidationErrors };
