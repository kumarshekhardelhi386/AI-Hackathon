/**
 * src/interfaces/middleware/validate.js
 *
 * Reusable express-validator result checker middleware.
 *
 * Usage — place after a validator rule chain in any route:
 *   router.post('/', agentValidator.create, validate, agentController.create)
 *
 * If validation errors exist, responds immediately with 422 Unprocessable
 * Entity and an array of field-level error messages.  The controller is
 * never reached, keeping controller code clean.
 */

'use strict';

const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      error: {
        message: 'Validation failed',
        fields: errors.array().map(({ path, msg }) => ({ field: path, message: msg })),
      },
    });
  }
  next();
};

module.exports = validate;
