/**
 * src/domain/repositories/agentRepository.js
 *
 * Data-access layer for the Agent entity.
 *
 * Implementation: in-memory store (data/mockDb.js)
 *
 * This file is the ONLY place that knows about the storage mechanism.
 * The application and domain layers call these functions and receive
 * plain POJOs — identical to what the previous Mongoose .lean() calls
 * returned.  All methods return Promises to preserve async compatibility.
 *
 * To swap back to MongoDB:
 *   1. Replace the `db.agents.*` calls with Mongoose model calls.
 *   2. No other file needs to change.
 *
 * Public API (unchanged from Mongoose version):
 *   findAll()           → Promise<Agent[]>
 *   findById(id)        → Promise<Agent|null>
 *   create(data)        → Promise<Agent>
 *   update(id, data)    → Promise<Agent|null>
 *   remove(id)          → Promise<Agent|null>
 */

'use strict';

const db = require('../../../data/mockDb');

/**
 * Return all agents sorted newest first.
 * @returns {Promise<Agent[]>}
 */
const findAll = () => db.agents.findAll();

/**
 * Find a single agent by its _id.
 * @param {string} id
 * @returns {Promise<Agent|null>}
 */
const findById = (id) => db.agents.findById(id);

/**
 * Persist a new agent document.
 * @param {{ name, description?, systemPrompt, model?, temperature?, maxTokens? }} data
 * @returns {Promise<Agent>}
 */
const create = (data) => db.agents.insert(data);

/**
 * Apply a partial update and return the updated document.
 * @param {string} id
 * @param {object} data
 * @returns {Promise<Agent|null>}
 */
const update = (id, data) => db.agents.update(id, data);

/**
 * Delete an agent and return the deleted document.
 * @param {string} id
 * @returns {Promise<Agent|null>}
 */
const remove = (id) => db.agents.remove(id);

module.exports = { findAll, findById, create, update, remove };
