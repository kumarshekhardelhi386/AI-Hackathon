/**
 * src/domain/repositories/mock/MockConversationRepository.js
 *
 * In-memory implementation of IConversationRepository.
 * Implements the BaseConversationRepository contract using the mockDb store.
 *
 * The mockDb instance is injected via the constructor so this class
 * has no direct import-time side effects and is trivially testable:
 *
 *   const store = require('../../../data/mockDb');
 *   const repo  = new MockConversationRepository(store);
 */

'use strict';

const { BaseConversationRepository } = require('../interfaces/IConversationRepository');

class MockConversationRepository extends BaseConversationRepository {
  /**
   * @param {object} db  The mockDb module (agents + conversations stores).
   */
  constructor(db) {
    super();
    this._store = db.conversations;
  }

  /**
   * Return all turns for a given agent, newest first.
   * @param {string} agentId
   * @returns {Promise<Conversation[]>}
   */
  findByAgentId(agentId) {
    return this._store.findByAgentId(agentId);
  }

  /**
   * Persist a new conversation turn.
   * The store assigns _id and createdAt automatically.
   * @param {{ agentId: string, userPrompt: string, aiResponse: string }} data
   * @returns {Promise<Conversation>}
   */
  create(data) {
    return this._store.insert(data);
  }

  /**
   * Delete all turns belonging to an agent (used during agent cascade-delete).
   * @param {string} agentId
   * @returns {Promise<{ deletedCount: number }>}
   */
  deleteByAgentId(agentId) {
    return this._store.deleteByAgentId(agentId);
  }

  /**
   * Delete a single turn by id.
   * @param {string} id
   * @returns {Promise<Conversation|null>}
   */
  deleteById(id) {
    return this._store.deleteById(id);
  }
}

module.exports = MockConversationRepository;
