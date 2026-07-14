/**
 * src/domain/repositories/interfaces/IAgentRepository.js
 *
 * Contract (interface) for every Agent repository implementation.
 *
 * Both MockAgentRepository and MongoAgentRepository must satisfy this
 * interface.  Because JavaScript has no built-in interface keyword, the
 * contract is expressed as:
 *   1. A JSDoc @interface typedef for editor type-checking.
 *   2. A runtime BaseAgentRepository class whose methods throw
 *      "not implemented" so a missing override is caught at test time,
 *      not in production.
 *
 * Method contracts
 * ─────────────────
 *   findAll()           → Promise<Agent[]>         newest first
 *   findById(id)        → Promise<Agent|null>
 *   create(data)        → Promise<Agent>            returns the created document
 *   update(id, data)    → Promise<Agent|null>       returns updated doc or null
 *   remove(id)          → Promise<Agent|null>       returns deleted doc or null
 *
 * All methods MUST:
 *   • Return a plain JavaScript object (POJO), never an ORM document instance.
 *   • Wrap the result in a Promise (even if the operation is synchronous).
 *   • Never throw for "not found" — return null instead; the service layer
 *     decides whether to surface a 404.
 */

'use strict';

/**
 * @typedef {Object} Agent
 * @property {string}  _id
 * @property {string}  name
 * @property {string}  description
 * @property {string}  systemPrompt
 * @property {string}  model
 * @property {number}  temperature
 * @property {number}  maxTokens
 * @property {string}  createdAt   ISO 8601
 * @property {string}  updatedAt   ISO 8601
 */

class BaseAgentRepository {
  /** @returns {Promise<Agent[]>} */
  findAll()           { throw new Error('IAgentRepository.findAll() not implemented'); }
  /** @param {string} id @returns {Promise<Agent|null>} */
  findById(id)        { throw new Error('IAgentRepository.findById() not implemented'); }
  /** @param {object} data @returns {Promise<Agent>} */
  create(data)        { throw new Error('IAgentRepository.create() not implemented'); }
  /** @param {string} id @param {object} data @returns {Promise<Agent|null>} */
  update(id, data)    { throw new Error('IAgentRepository.update() not implemented'); }
  /** @param {string} id @returns {Promise<Agent|null>} */
  remove(id)          { throw new Error('IAgentRepository.remove() not implemented'); }
}

module.exports = { BaseAgentRepository };
