/**
 * src/interfaces/controllers/chatController.js
 *
 * HTTP controller for Chat and History endpoints.
 *
 * Endpoints:
 *   POST /api/v1/chat              → chat
 *   GET  /api/v1/history/:agentId  → history
 *
 * Each method:
 *   1. Extracts validated data from req
 *   2. Delegates to chatService
 *   3. Returns a consistent JSON envelope { success, data }
 *
 * All errors propagate to the global errorHandler via next(err).
 */

'use strict';

// Services are injected by the DI container — this controller does not
// know (or care) which repository implementation is active.
const { chatService } = require('../../infrastructure/container');

/**
 * POST /api/v1/chat
 * Body: { agentId, userPrompt }
 * Returns the saved Conversation turn { agentId, userPrompt, aiResponse, createdAt }
 */
const chat = async (req, res, next) => {
  try {
    const { agentId, userPrompt } = req.body;
    const turn = await chatService.chat(agentId, userPrompt);
    res.status(201).json({ success: true, data: turn });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/history/:agentId
 * Returns all conversation turns for the given agent, newest first.
 */
const history = async (req, res, next) => {
  try {
    const turns = await chatService.getHistory(req.params.agentId);
    res.status(200).json({ success: true, data: turns });
  } catch (err) {
    next(err);
  }
};

module.exports = { chat, history };
