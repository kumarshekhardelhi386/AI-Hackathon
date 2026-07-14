/**
 * src/interfaces/middleware/errorHandler.js
 *
 * Global Express error-handling middleware.
 * Must be registered LAST in the middleware chain (after all routes).
 *
 * Accepts an AppError instance (with a statusCode property) or any
 * generic Error.  Stack traces are suppressed in production.
 */

'use strict';

const { env } = require('../../config/env');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (env.NODE_ENV !== 'production') {
    console.error(`[Error] ${req.method} ${req.originalUrl} → ${statusCode}`, err);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(env.NODE_ENV !== 'production' && { stack: err.stack }),
    },
  });
};

module.exports = errorHandler;
