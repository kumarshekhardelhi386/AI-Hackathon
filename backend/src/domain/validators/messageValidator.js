/**
 * src/domain/validators/messageValidator.js
 *
 * express-validator rule chains for Chat / Message endpoints.
 */

'use strict';

const { body, param } = require('express-validator');

// Validate the body when sending a new message
const send = [
  body('content')
    .trim()
    .notEmpty().withMessage('content is required')
    .isLength({ max: 8000 }).withMessage('content must be at most 8000 characters'),
];

// Validate that :conversationId is a valid MongoDB ObjectId
const conversationParam = [
  param('id')
    .isMongoId().withMessage('Invalid conversation ID'),
];

module.exports = { send, conversationParam };
