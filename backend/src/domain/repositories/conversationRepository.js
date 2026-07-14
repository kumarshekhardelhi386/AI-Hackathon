/**
 * src/domain/repositories/conversationRepository.js
 *
 * Data-access layer for the Conversation entity.
 *
 * Implementation: in-memory store (data/mockDb.js)
 *
 * Each Conversation document is one complete Q&A turn:
 *   { _id, agentId, userPrompt, aiResponse, createdAt }
 *
 * All methods return Promises to preserve async compatibility.
 *
 * To swap back to MongoDB:
 *   1. Replace the `db.conversations.*` calls with Mongoose model calls.
 *   2. No other file needs to change.
 *
 * Public API (unchanged from Mongoose version):
 *   findByAgentId(agentId)  → Promise<Conversation[]>
 *   create(data)             → Promise<Conversation>
 *   deleteByAgentId(agentId) → Promise<{ deletedCount }>
 */

'use strict';

const db = require('../../../data/mockDb');

/**
 * Return all conversation turns for a given agent, newest first.
 * @param {string} agentId
 * @returns {Promise<Conversation[]>}
 */
const findByAgentId = (agentId) => db.conversations.findByAgentId(agentId);

/**
 * Persist a new conversation turn.
 * @param {{ agentId: string, userPrompt: string, aiResponse: string }} data
 * @returns {Promise<Conversation>}
 */
const create = (data) => db.conversations.insert(data);

/**
 * Delete all conversation turns belonging to an agent.
 * Called during agent cascade-delete.
 * @param {string} agentId
 * @returns {Promise<{ deletedCount: number }>}
 */
const deleteByAgentId = (agentId) => db.conversations.deleteByAgentId(agentId);

module.exports = { findByAgentId, create, deleteByAgentId };
