/**
 * src/services/agentService.js
 *
 * Agent-specific HTTP helpers.
 * All calls delegate to ApiService which handles loading state,
 * retries, and error classification.
 *
 * This module keeps the existing function-based export contract so
 * components and hooks that already import from here need no changes.
 */

import apiService from '@/services/apiService';
import apiClient  from '@/config/api';

/** @returns {Promise<Agent[]>} */
export const listAgents = () => apiService.getAgents();

/** @param {string} id @returns {Promise<Agent>} */
export const getAgent = (id) => apiClient.get(`/agents/${id}`);

/**
 * @param {{ name, description?, systemPrompt, model?, temperature?, maxTokens?, businessRequirement? }} data
 * @returns {Promise<Agent>}
 */
export const createAgent = (data) => apiService.createAgent(data);

/**
 * @param {string} id
 * @param {Partial<Agent>} data
 * @returns {Promise<Agent>}
 */
export const updateAgent = (id, data) => apiClient.put(`/agents/${id}`, data);

/** @param {string} id @returns {Promise<void>} */
export const deleteAgent = (id) => apiClient.delete(`/agents/${id}`);

/**
 * AI-generate a system prompt from a business requirement.
 * @param {{ name?: string, description?: string, businessRequirement: string }} data
 * @returns {Promise<{ systemPrompt, role, capabilities, limitations, suggestedTemperature }>}
 */
export const generatePrompt = (data) => apiService.generateAgentPrompt(data);
