/**
 * src/services/apiService.js
 *
 * Unified API service — the single source of truth for all HTTP calls.
 *
 * Design
 * ──────
 * • Class-based singleton so loading state is shared across the app.
 * • Every method is async/await with full error propagation.
 * • Loading state is tracked per-method key and broadcast to React
 *   subscribers via a lightweight event emitter (no extra dependency).
 * • Retry logic and error classification live in config/api.js so this
 *   class only concerns itself with business-level methods.
 *
 * Exported methods
 * ────────────────
 *   getAgents()               GET  /agents
 *   createAgent(data)         POST /agents
 *   chat(agentId, userPrompt) POST /chat
 *   getHistory(agentId)       GET  /history/:agentId
 *
 * Loading state
 * ─────────────
 *   apiService.isLoading(key)   — synchronous snapshot
 *   apiService.subscribe(fn)    — subscribe to loading changes (returns unsubscribe fn)
 *   useApiLoading(key)          — React hook (see src/hooks/useApiLoading.js)
 *
 * Usage
 * ─────
 *   import apiService from '@/services/apiService';
 *
 *   // Plain async/await
 *   const agents = await apiService.getAgents();
 *
 *   // React hook for loading indicator
 *   const loading = useApiLoading('getAgents');
 */

import apiClient from '@/config/api';

// ── Loading key constants (exported for use in hooks) ────────────────────────
export const LOADING_KEYS = Object.freeze({
  GET_AGENTS:       'getAgents',
  CREATE_AGENT:     'createAgent',
  GENERATE_PROMPT:  'generatePrompt',
  CHAT:             'chat',
  GET_HISTORY:      'getHistory',
});

// ── ApiService class ──────────────────────────────────────────────────────────
class ApiService {
  /** @type {Map<string, boolean>} */
  #loading = new Map();

  /** @type {Set<function>} */
  #subscribers = new Set();

  // ── Loading state management ────────────────────────────────────────────────

  /**
   * Returns true if the given method key is currently in-flight.
   * @param {string} key
   * @returns {boolean}
   */
  isLoading(key) {
    return this.#loading.get(key) === true;
  }

  /**
   * Returns a snapshot of all current loading states.
   * @returns {Record<string, boolean>}
   */
  getLoadingState() {
    return Object.fromEntries(this.#loading);
  }

  /**
   * Subscribe to loading state changes.
   * The callback receives { key, loading } on every change.
   * @param {function({ key: string, loading: boolean }): void} fn
   * @returns {function} unsubscribe
   */
  subscribe(fn) {
    this.#subscribers.add(fn);
    return () => this.#subscribers.delete(fn);
  }

  #setLoading(key, value) {
    if (this.#loading.get(key) === value) return; // no change
    this.#loading.set(key, value);
    this.#subscribers.forEach((fn) => fn({ key, loading: value }));
  }

  /**
   * Internal helper — sets loading, calls fn, clears loading, returns result.
   * Always clears loading even if fn throws.
   * @template T
   * @param {string} key
   * @param {function(): Promise<T>} fn
   * @returns {Promise<T>}
   */
  async #call(key, fn) {
    this.#setLoading(key, true);
    try {
      return await fn();
    } finally {
      this.#setLoading(key, false);
    }
  }

  // ── Agent methods ───────────────────────────────────────────────────────────

  /**
   * Fetch all agents, sorted newest first.
   * Retries up to 3× on network / 5xx errors (see config/api.js).
   *
   * @returns {Promise<Agent[]>}
   * @throws {ApiError}
   */
  getAgents() {
    return this.#call(LOADING_KEYS.GET_AGENTS, () =>
      apiClient.get('/agents')
    );
  }

  /**
   * Create a new agent.
   * Not retried — POST is not idempotent.
   *
   * @param {{
   *   name: string,
   *   description?: string,
   *   systemPrompt: string,
   *   model?: string,
   *   temperature?: number,
   *   maxTokens?: number,
   * }} data
   * @returns {Promise<Agent>}
   * @throws {ApiError}
   */
  createAgent(data) {
    return this.#call(LOADING_KEYS.CREATE_AGENT, () =>
      apiClient.post('/agents', data)
    );
  }

  /**
   * AI-generate a system prompt from a business requirement.
   * Not retried — generative calls should not be duplicated.
   *
   * @param {{ name?: string, description?: string, businessRequirement: string }} data
   * @returns {Promise<GeneratedPrompt>}
   */
  generateAgentPrompt(data) {
    if (!data.businessRequirement?.trim()) {
      throw new Error('businessRequirement is required');
    }
    return this.#call(LOADING_KEYS.GENERATE_PROMPT, () =>
      apiClient.post('/agents/generate-prompt', data)
    );
  }

  // ── Chat methods ────────────────────────────────────────────────────────────

  /**
   * Send a user prompt to an agent and receive the AI response.
   * Not retried — avoids sending the same prompt twice.
   *
   * @param {string} agentId
   * @param {string} userPrompt
   * @returns {Promise<{ agentId: string, userPrompt: string, aiResponse: string, createdAt: string }>}
   * @throws {ApiError}
   */
  chat(agentId, userPrompt) {
    if (!agentId)    throw new Error('agentId is required');
    if (!userPrompt?.trim()) throw new Error('userPrompt must not be empty');

    return this.#call(LOADING_KEYS.CHAT, () =>
      apiClient.post('/chat', { agentId, userPrompt })
    );
  }

  /**
   * Fetch the conversation history for an agent (newest first).
   * Retries up to 3× on transient errors.
   *
   * @param {string} agentId
   * @returns {Promise<Array<{ agentId: string, userPrompt: string, aiResponse: string, createdAt: string }>>}
   * @throws {ApiError}
   */
  getHistory(agentId) {
    if (!agentId) throw new Error('agentId is required');

    return this.#call(LOADING_KEYS.GET_HISTORY, () =>
      apiClient.get(`/history/${agentId}`)
    );
  }
}

// ── Singleton export ──────────────────────────────────────────────────────────
const apiService = new ApiService();
export default apiService;
