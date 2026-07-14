/**
 * src/services/chatService.js
 *
 * Chat-specific HTTP helpers.
 * All calls delegate to ApiService which handles loading state,
 * retries, and error classification.
 *
 * This module keeps the existing function-based export contract so
 * hooks and components that already import from here need no changes.
 */

import apiService from '@/services/apiService';

/**
 * Send a user prompt to an agent and receive the AI response.
 * @param {string} agentId
 * @param {string} userPrompt
 * @returns {Promise<{ agentId, userPrompt, aiResponse, createdAt }>}
 */
export const chat = (agentId, userPrompt) =>
  apiService.chat(agentId, userPrompt);

/**
 * Fetch the full conversation history for an agent, newest first.
 * @param {string} agentId
 * @returns {Promise<Array<{ agentId, userPrompt, aiResponse, createdAt }>>}
 */
export const getHistory = (agentId) =>
  apiService.getHistory(agentId);
