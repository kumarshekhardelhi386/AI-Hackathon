/**
 * src/domain/repositories/mongo/MongoAgentRepository.js
 *
 * MongoDB/Mongoose implementation of IAgentRepository.
 *
 * Prerequisites (when USE_MOCK_DB=false):
 *   npm install mongoose
 *
 * The Mongoose model is lazy-loaded on first use so that importing this
 * class does not throw if mongoose is not installed and the mock store
 * is selected instead.
 *
 * Returns plain POJOs via .lean() on all read operations, matching the
 * same contract as MockAgentRepository.
 */

'use strict';

const { BaseAgentRepository } = require('../interfaces/IAgentRepository');

class MongoAgentRepository extends BaseAgentRepository {
  constructor() {
    super();
    this._model = null;
  }

  /**
   * Lazy-load the Mongoose Agent model.
   * Throws a clear error if mongoose is not installed.
   * @private
   */
  _getModel() {
    if (this._model) return this._model;
    try {
      this._model = require('../../models/Agent');
      return this._model;
    } catch (err) {
      if (err.code === 'MODULE_NOT_FOUND' && err.message.includes('mongoose')) {
        throw new Error(
          '[MongoAgentRepository] mongoose is not installed.\n' +
          '  Set USE_MOCK_DB=true  or  run: npm install mongoose'
        );
      }
      throw err;
    }
  }

  /**
   * Return all agents sorted newest first.
   * @returns {Promise<Agent[]>}
   */
  findAll() {
    return this._getModel().find().sort({ createdAt: -1 }).lean();
  }

  /**
   * Find a single agent by MongoDB _id.
   * @param {string} id
   * @returns {Promise<Agent|null>}
   */
  findById(id) {
    return this._getModel().findById(id).lean();
  }

  /**
   * Persist a new agent document.
   * Mongoose assigns _id and createdAt/updatedAt via { timestamps: true }.
   * @param {object} data
   * @returns {Promise<Agent>}
   */
  async create(data) {
    const doc = await this._getModel().create(data);
    return doc.toObject();
  }

  /**
   * Apply a partial update and return the updated document.
   * @param {string} id
   * @param {object} data
   * @returns {Promise<Agent|null>}
   */
  update(id, data) {
    return this._getModel()
      .findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .lean();
  }

  /**
   * Delete an agent and return the deleted document.
   * @param {string} id
   * @returns {Promise<Agent|null>}
   */
  remove(id) {
    return this._getModel().findByIdAndDelete(id).lean();
  }
}

module.exports = MongoAgentRepository;
