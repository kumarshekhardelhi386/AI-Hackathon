/**
 * src/interfaces/routes/chatRoutes.js
 *
 * Route → Validator → validate MW → Controller
 *
 * Exposed endpoints:
 *   POST /api/v1/chat              — send a prompt, receive AI response
 *   GET  /api/v1/history/:agentId  — fetch conversation history for an agent
 */

'use strict';

const { Router } = require('express');
const chatController = require('../controllers/chatController');
const chatValidator  = require('../../domain/validators/chatValidator');
const validate       = require('../middleware/validate');

const router = Router();

// POST /api/v1/chat
// Body: { agentId, userPrompt }
router.post('/chat', chatValidator.chat, validate, chatController.chat);

// GET /api/v1/history/:agentId
router.get('/history/:agentId', chatValidator.historyParam, validate, chatController.history);

module.exports = router;
