/**
 * src/domain/repositories/mock/MockAgentRepository.js
 *
 * In-memory implementation of IAgentRepository.
 * Implements the BaseAgentRepository contract using the mockDb store.
 *
 * The mockDb instance is injected via the constructor so this class
 * has no direct import-time side effects and is trivially testable:
 *
 *   const store = require('../../../data/mockDb');
 *   const repo  = new MockAgentRepository(store);
 *
 * All operations delegate to the db.agents store (data/mockDb.js)
 * and return Promises of plain POJOs, satisfying the interface contract.
 */

'use strict';

const { BaseAgentRepository } = require('../interfaces/IAgentRepository');

class MockAgentRepository extends BaseAgentRepository {
  /**
   * @param {object} db  The mockDb module (agents + conversations stores).
   *                     Injected so this class never calls require() itself.
   */
  constructor(db) {
    super();
    this._store = db.agents;
  }

  /**
   * Return all agents sorted newest first.
   * @returns {Promise<Agent[]>}
   */
  findAll() {
    return this._store.findAll();
  }

  /**
   * Find a single agent by _id.
   * @param {string} id
   * @returns {Promise<Agent|null>}
   */
  findById(id) {
    return this._store.findById(id);
  }

  /**
   * Persist a new agent document.
   * The store assigns _id, createdAt, and updatedAt automatically.
   * @param {{ name, description?, systemPrompt, model?, temperature?, maxTokens? }} data
   * @returns {Promise<Agent>}
   */
  create(data) {
    return this._store.insert(data);
  }

  /**
   * Apply a partial update. Returns the updated document or null.
   * @param {string} id
   * @param {object} data
   * @returns {Promise<Agent|null>}
   */
  update(id, data) {
    return this._store.update(id, data);
  }

  /**
   * Remove an agent by id. Returns the deleted document or null.
   * @param {string} id
   * @returns {Promise<Agent|null>}
   */
  remove(id) {
    return this._store.remove(id);
  }
}

module.exports = MockAgentRepository;
