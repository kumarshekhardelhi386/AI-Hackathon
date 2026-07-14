/**
 * src/infrastructure/repositoryFactory.js
 *
 * Repository Factory.
 *
 * Reads USE_MOCK_DB from the environment and returns a set of repository
 * instances that satisfy the IAgentRepository and IConversationRepository
 * contracts.
 *
 * The factory is the ONLY place in the codebase that decides which
 * concrete implementation to use.  All other layers (services,
 * controllers) receive the implementations via the DI container and
 * are completely unaware of the underlying storage technology.
 *
 * Usage:
 *   const factory = require('./repositoryFactory');
 *   const { agentRepository, conversationRepository } = factory.create(true);
 *
 * Adding a new storage backend (e.g. Redis, DynamoDB):
 *   1. Create RedisAgentRepository extending BaseAgentRepository.
 *   2. Create RedisConversationRepository extending BaseConversationRepository.
 *   3. Add a new branch in factory.create() below.
 *   4. Set the appropriate env var.
 *   Nothing else changes.
 */

'use strict';

const MockAgentRepository        = require('../domain/repositories/mock/MockAgentRepository');
const MockConversationRepository  = require('../domain/repositories/mock/MockConversationRepository');
const MongoAgentRepository        = require('../domain/repositories/mongo/MongoAgentRepository');
const MongoConversationRepository = require('../domain/repositories/mongo/MongoConversationRepository');

/**
 * @typedef {Object} RepositorySet
 * @property {import('../domain/repositories/interfaces/IAgentRepository').BaseAgentRepository}       agentRepository
 * @property {import('../domain/repositories/interfaces/IConversationRepository').BaseConversationRepository} conversationRepository
 */

const repositoryFactory = {
  /**
   * Create and return a matched pair of repository instances.
   *
   * @param {boolean} useMock
   *   true  → in-memory MockRepository instances (no external DB)
   *   false → MongoDB MongoRepository instances (requires mongoose + MONGODB_URI)
   *
   * @returns {RepositorySet}
   */
  create(useMock) {
    if (useMock) {
      // Lazy-require mockDb so it is only loaded when the mock store is active.
      const mockDb = require('../../data/mockDb');

      console.log('[RepositoryFactory] Using in-memory MockRepository');

      return {
        agentRepository:        new MockAgentRepository(mockDb),
        conversationRepository: new MockConversationRepository(mockDb),
      };
    }

    // MongoDB path — mongoose and MONGODB_URI must be available.
    console.log('[RepositoryFactory] Using MongoRepository');

    return {
      agentRepository:        new MongoAgentRepository(),
      conversationRepository: new MongoConversationRepository(),
    };
  },
};

module.exports = repositoryFactory;
