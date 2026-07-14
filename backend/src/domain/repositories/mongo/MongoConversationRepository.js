/**
 * src/domain/repositories/mongo/MongoConversationRepository.js
 *
 * MongoDB/Mongoose implementation of IConversationRepository.
 *
 * Prerequisites (when USE_MOCK_DB=false):
 *   npm install mongoose
 *
 * The Mongoose model is lazy-loaded on first use so that importing this
 * class does not throw if mongoose is not installed and the mock store
 * is selected instead.
 */

'use strict';

const { BaseConversationRepository } = require('../interfaces/IConversationRepository');

class MongoConversationRepository extends BaseConversationRepository {
  constructor() {
    super();
    this._model = null;
  }

  /**
   * Lazy-load the Mongoose Conversation model.
   * @private
   */
  _getModel() {
    if (this._model) return this._model;
    try {
      this._model = require('../../models/Conversation');
      return this._model;
    } catch (err) {
      if (err.code === 'MODULE_NOT_FOUND' && err.message.includes('mongoose')) {
        throw new Error(
          '[MongoConversationRepository] mongoose is not installed.\n' +
          '  Set USE_MOCK_DB=true  or  run: npm install mongoose'
        );
      }
      throw err;
    }
  }

  /**
   * Return all turns for a given agent, newest first.
   * @param {string} agentId
   * @returns {Promise<Conversation[]>}
   */
  findByAgentId(agentId) {
    return this._getModel()
      .find({ agentId })
      .sort({ createdAt: -1 })
      .lean();
  }

  /**
   * Persist a new conversation turn.
   * @param {{ agentId: string, userPrompt: string, aiResponse: string }} data
   * @returns {Promise<Conversation>}
   */
  async create(data) {
    const doc = await this._getModel().create(data);
    return doc.toObject();
  }

  /**
   * Delete all turns belonging to an agent.
   * @param {string} agentId
   * @returns {Promise<{ deletedCount: number }>}
   */
  deleteByAgentId(agentId) {
    return this._getModel().deleteMany({ agentId });
  }

  /**
   * Delete a single turn by id.
   * @param {string} id
   * @returns {Promise<Conversation|null>}
   */
  deleteById(id) {
    return this._getModel().findByIdAndDelete(id).lean();
  }
}

module.exports = MongoConversationRepository;
