/**
 * src/infrastructure/container.js
 *
 * Dependency Injection Container.
 *
 * This is the single composition root of the application.
 * It is the ONLY file that knows:
 *   1. Which repository implementations are active (via RepositoryFactory)
 *   2. Which service instances exist
 *   3. How services are wired to their dependencies
 *
 * Every other layer (controllers, routes) imports from this module and
 * receives pre-wired instances.  No layer below this file calls
 * require() on a repository or on another service directly.
 *
 * Dependency graph (left → right = depends on)
 * ─────────────────────────────────────────────
 *   container
 *     ├── repositoryFactory    (reads USE_MOCK_DB from env)
 *     │     ├── MockAgentRepository       (USE_MOCK_DB=true)
 *     │     ├── MockConversationRepository
 *     │     ├── MongoAgentRepository      (USE_MOCK_DB=false)
 *     │     └── MongoConversationRepository
 *     ├── agentService         ← injected: agentRepo + conversationRepo
 *     ├── chatService          ← injected: agentRepo + conversationRepo + openAIService
 *     └── openAIService        (infrastructure, no repo dependency)
 *
 * Replacing the storage layer: change USE_MOCK_DB in .env.
 * No other file needs to change.
 */

'use strict';

const { env }              = require('../config/env');
const repositoryFactory    = require('./repositoryFactory');
const openAIService        = require('./openai/openAIService');
const { createAgentService } = require('../application/agentService');
const { createChatService }  = require('../application/chatService');

// ── 1. Create repository instances via factory ────────────────────────────────
//   The factory reads env.USE_MOCK_DB and returns the correct pair of repos.
const { agentRepository, conversationRepository } = repositoryFactory.create(env.USE_MOCK_DB);

// ── 2. Wire and create service instances ─────────────────────────────────────
const agentService = createAgentService({
  agentRepository,
  conversationRepository,
  openAIService,   // injected so agentService can call generatePrompt
});

const chatService = createChatService({
  agentRepository,
  conversationRepository,
  openAIService,
});

// ── 3. Export singletons for use by controllers ───────────────────────────────
module.exports = {
  // Services — the only things controllers should import
  agentService,
  chatService,

  // Repositories — exposed for integration tests and the /health endpoint
  repositories: { agentRepository, conversationRepository },
};
