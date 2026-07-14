/**
 * src/application/chatService.js
 *
 * Factory function that creates the ChatService with injected dependencies.
 *
 * The service has NO knowledge of which repository implementation is used
 * (mock or MongoDB) â€” it receives repositories via the DI container.
 *
 * Usage (handled automatically by container.js):
 *   const svc = createChatService({ agentRepository, conversationRepository, openAIService });
 *   svc.chat(agentId, userPrompt);
 *
 * chat()       â€” full AI round-trip (resolve agent â†’ build prompt â†’ call OpenAI â†’ persist)
 * getHistory() â€” fetch all past turns for an agent
 */

'use strict';

const AppError = require('../domain/errors/AppError');

// Maximum past turns sent as context per OpenAI request
const CONTEXT_TURNS = 10;

/**
 * @param {object} deps
 * @param {import('../domain/repositories/interfaces/IAgentRepository').BaseAgentRepository}       deps.agentRepository
 * @param {import('../domain/repositories/interfaces/IConversationRepository').BaseConversationRepository} deps.conversationRepository
 * @param {import('../infrastructure/openai/openAIService')} deps.openAIService
 */
const createChatService = ({ agentRepository, conversationRepository, openAIService }) => {

  /**
   * Send a user prompt to the agentâ€™s AI model and persist the result.
   * @param {string} agentId
   * @param {string} userPrompt
   * @returns {Promise<Conversation>}
   * @throws {AppError} 404 if agent not found
   */
  const chat = async (agentId, userPrompt) => {
    // 1. Resolve agent
    const agent = await agentRepository.findById(agentId);
    if (!agent) throw new AppError('Agent not found', 404);

    // 2. Fetch recent history for context (newest first, then reverse for chronological order)
    const recentTurns  = await conversationRepository.findByAgentId(agentId);
    const contextTurns = recentTurns.slice(0, CONTEXT_TURNS).reverse();

    // 3 & 4. Build prompt + call OpenAI
    const { aiResponse } = await openAIService.generateResponse(
      agent,
      userPrompt,
      contextTurns
    );

    // 5. Persist the completed turn
    return conversationRepository.create({ agentId, userPrompt, aiResponse });
  };

  /**
   * Return the full conversation history for an agent, newest first.
   * @param {string} agentId
   * @returns {Promise<Conversation[]>}
   * @throws {AppError} 404 if agent not found
   */
  const getHistory = async (agentId) => {
    const agent = await agentRepository.findById(agentId);
    if (!agent) throw new AppError('Agent not found', 404);
    return conversationRepository.findByAgentId(agentId);
  };

  return { chat, getHistory };
};

module.exports = { createChatService };
