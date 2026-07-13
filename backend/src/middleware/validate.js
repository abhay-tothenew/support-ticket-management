import { validationResult } from 'express-validator';

import { AppError } from '../errors/AppError.js';

export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const details = {};

    for (const error of errors.array()) {
      details[error.path] = error.msg;
    }

    return next(
      new AppError('VALIDATION_ERROR', 'Validation failed', 400, details)
    );
  }

  next();
}
