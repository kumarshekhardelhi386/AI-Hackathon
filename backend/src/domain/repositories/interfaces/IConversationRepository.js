/**
 * src/domain/repositories/interfaces/IConversationRepository.js
 *
 * Contract (interface) for every Conversation repository implementation.
 *
 * Both MockConversationRepository and MongoConversationRepository must
 * satisfy this interface.
 *
 * Method contracts
 * ─────────────────
 *   findByAgentId(agentId)   → Promise<Conversation[]>   newest first
 *   create(data)             → Promise<Conversation>      returns created document
 *   deleteByAgentId(agentId) → Promise<{ deletedCount: number }>
 *   deleteById(id)           → Promise<Conversation|null>
 *
 * All methods MUST:
 *   • Return plain JavaScript objects (POJOs), never ORM documents.
 *   • Wrap results in Promises.
 *   • Return null / empty array for "not found", not throw.
 */

'use strict';

/**
 * @typedef {Object} Conversation
 * @property {string} _id
 * @property {string} agentId
 * @property {string} userPrompt
 * @property {string} aiResponse
 * @property {string} createdAt   ISO 8601
 */

class BaseConversationRepository {
  /** @param {string} agentId @returns {Promise<Conversation[]>} */
  findByAgentId(agentId)   { throw new Error('IConversationRepository.findByAgentId() not implemented'); }
  /** @param {object} data @returns {Promise<Conversation>} */
  create(data)             { throw new Error('IConversationRepository.create() not implemented'); }
  /** @param {string} agentId @returns {Promise<{ deletedCount: number }>} */
  deleteByAgentId(agentId) { throw new Error('IConversationRepository.deleteByAgentId() not implemented'); }
  /** @param {string} id @returns {Promise<Conversation|null>} */
  deleteById(id)           { throw new Error('IConversationRepository.deleteById() not implemented'); }
}

module.exports = { BaseConversationRepository };
