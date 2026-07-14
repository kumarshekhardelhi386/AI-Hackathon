/**
 * src/interfaces/routes/agentRoutes.js
 *
 * Route -> Validator -> validate MW -> Controller
 *
 * Exposed endpoints:
 *   POST /api/v1/agents                  - create a new agent
 *   GET  /api/v1/agents                  - list all agents
 *   POST /api/v1/agents/generate-prompt  - AI-generate a system prompt
 */

'use strict';

const { Router } = require('express');
const agentController = require('../controllers/agentController');
const agentValidator  = require('../../domain/validators/agentValidator');
const validate        = require('../middleware/validate');

const router = Router();

// POST /api/v1/agents/generate-prompt  (must be before /:id routes)
router.post('/generate-prompt', agentValidator.generatePrompt, validate, agentController.generatePrompt);

// POST /api/v1/agents
router.post('/', agentValidator.create, validate, agentController.create);

// GET  /api/v1/agents
router.get('/', agentController.list);

// GET    /api/v1/agents/:id
router.get('/:id', agentController.getById);

// PUT    /api/v1/agents/:id
router.put('/:id', agentValidator.update, validate, agentController.update);

// DELETE /api/v1/agents/:id
router.delete('/:id', agentController.remove);

module.exports = router;
