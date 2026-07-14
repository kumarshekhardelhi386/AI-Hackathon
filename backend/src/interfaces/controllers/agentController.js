/**
 * src/interfaces/controllers/agentController.js
 *
 * HTTP controller for the Agent resource.
 *
 * Endpoints:
 *   POST /api/v1/agents   → create
 *   GET  /api/v1/agents   → list
 *
 * Each method:
 *   1. Extracts validated data from req
 *   2. Delegates to agentService
 *   3. Returns a consistent JSON envelope { success, data }
 *
 * All errors propagate to the global errorHandler via next(err).
 */

'use strict';

// Services are injected by the DI container — this controller does not
// know (or care) which repository implementation is active.
const { agentService } = require('../../infrastructure/container');

/**
 * GET /api/v1/agents/:id
 */
const getById = async (req, res, next) => {
  try {
    const agent = await agentService.getAgent(req.params.id);
    res.status(200).json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/agents/:id
 * Body: partial agent fields
 */
const update = async (req, res, next) => {
  try {
    const agent = await agentService.updateAgent(req.params.id, req.body);
    res.status(200).json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/agents/:id
 */
const remove = async (req, res, next) => {
  try {
    await agentService.deleteAgent(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/agents
 * Body: { name, description?, systemPrompt, model?, temperature?, maxTokens? }
 */
const create = async (req, res, next) => {
  try {
    const agent = await agentService.createAgent(req.body);
    res.status(201).json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/agents
 * Returns all agents sorted newest first.
 */
const list = async (req, res, next) => {
  try {
    const agents = await agentService.listAgents();
    res.status(200).json({ success: true, data: agents });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/agents/generate-prompt
 * Body: { name?, description?, businessRequirement }
 * Returns AI-generated systemPrompt, role, capabilities, limitations, suggestedTemperature
 */
const generatePrompt = async (req, res, next) => {
  try {
    const result = await agentService.generatePrompt(req.body);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, generatePrompt, getById, update, remove };
