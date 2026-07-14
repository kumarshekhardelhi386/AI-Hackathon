/**
 * src/domain/validators/chatValidator.js
 *
 * express-validator rule chain for POST /chat.
 *
 * Validates both the agentId reference and the userPrompt body field
 * before the request reaches the controller.
 */

'use strict';

const { body, param } = require('express-validator');

// Rules for POST /chat
const chat = [
  body('agentId')
    .notEmpty().withMessage('agentId is required')
    .isString().withMessage('agentId must be a string'),

  body('userPrompt')
    .trim()
    .notEmpty().withMessage('userPrompt is required')
    .isLength({ max: 8000 }).withMessage('userPrompt must be at most 8000 characters'),
];

// Rules for GET /history/:agentId  (route param)
// Accepts both MongoDB ObjectId and UUID v4 (used by the mock store)
const historyParam = [
  param('agentId')
    .notEmpty().withMessage('agentId is required')
    .isString().withMessage('agentId must be a string'),
];

module.exports = { chat, historyParam };
