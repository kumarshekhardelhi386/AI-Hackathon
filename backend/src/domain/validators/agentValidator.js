/**
 * src/domain/validators/agentValidator.js
 *
 * express-validator rule chains for Agent endpoints.
 *
 * These arrays are passed directly to the route definition:
 *   router.post('/', agentValidator.create, validate, agentController.create)
 *
 * Keeping validation rules in the domain layer means the shape of a valid
 * Agent is co-located with the Agent model, not scattered across route files.
 */

'use strict';

const { body } = require('express-validator');

const ALLOWED_MODELS = ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo'];

const create = [
  body('name')
    .trim()
    .notEmpty().withMessage('name is required')
    .isLength({ min: 2, max: 80 }).withMessage('name must be 2–80 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('description must be at most 300 characters'),

  body('systemPrompt')
    .trim()
    .notEmpty().withMessage('systemPrompt is required')
    .isLength({ max: 4000 }).withMessage('systemPrompt must be at most 4000 characters'),

  body('model')
    .optional()
    .isIn(ALLOWED_MODELS).withMessage(`model must be one of: ${ALLOWED_MODELS.join(', ')}`),

  body('temperature')
    .optional()
    .isFloat({ min: 0, max: 2 }).withMessage('temperature must be between 0 and 2'),

  body('maxTokens')
    .optional()
    .isInt({ min: 1, max: 4096 }).withMessage('maxTokens must be between 1 and 4096'),
];

// Update uses the same rules but all fields are optional
const update = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 }).withMessage('name must be 2–80 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('description must be at most 300 characters'),

  body('systemPrompt')
    .optional()
    .trim()
    .isLength({ max: 4000 }).withMessage('systemPrompt must be at most 4000 characters'),

  body('model')
    .optional()
    .isIn(ALLOWED_MODELS).withMessage(`model must be one of: ${ALLOWED_MODELS.join(', ')}`),

  body('temperature')
    .optional()
    .isFloat({ min: 0, max: 2 }).withMessage('temperature must be between 0 and 2'),

  body('maxTokens')
    .optional()
    .isInt({ min: 1, max: 4096 }).withMessage('maxTokens must be between 1 and 4096'),
];

// Rules for POST /agents/generate-prompt
const generatePrompt = [
  body('businessRequirement')
    .trim()
    .notEmpty().withMessage('businessRequirement is required')
    .isLength({ max: 2000 }).withMessage('businessRequirement must be at most 2000 characters'),

  body('name')
    .optional()
    .trim()
    .isLength({ max: 80 }).withMessage('name must be at most 80 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('description must be at most 300 characters'),
];

module.exports = { create, update, generatePrompt };
