/**
 * src/domain/errors/AppError.js
 *
 * Custom application error class.
 * Carries an HTTP statusCode so the error handler can respond correctly.
 * Using a dedicated class lets us distinguish operational errors (handled)
 * from programming errors (unexpected crashes).
 */

'use strict';

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
