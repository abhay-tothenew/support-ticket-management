import { AppError } from '../errors/AppError.js';
import { TransitionError } from '../errors/TransitionError.js';

export function notFoundHandler(req, res, next) {
  next(
    new AppError(
      'NOT_FOUND',
      `Route not found: ${req.method} ${req.originalUrl}`,
      404
    )
  );
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred';
  let details = {};

  if (err instanceof AppError || err instanceof TransitionError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
    details = err.details ?? {};
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = Object.fromEntries(
      Object.entries(err.errors ?? {}).map(([field, fieldError]) => [
        field,
        fieldError.message,
      ])
    );
  } else if (process.env.NODE_ENV === 'development') {
    message = err.message || message;
    if (err.stack) {
      details = { stack: err.stack };
    }
  }

  if (process.env.NODE_ENV !== 'test') {
    const shouldLog =
      !(err instanceof AppError) || err.statusCode >= 500;
    if (shouldLog) {
      console.error(err);
    }
  }

  res.status(statusCode).json({
    error: {
      code,
      message,
      details,
    },
  });
}
