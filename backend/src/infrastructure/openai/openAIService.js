/**
 * src/infrastructure/openai/openAIService.js
 *
 * High-level OpenAI service.
 *
 * Responsibilities:
 *   1. Receive an Agent document (systemPrompt, model, temperature, maxTokens)
 *   2. Receive the user's prompt
 *   3. Combine the system prompt + conversation history + user prompt into
 *      the correct messages array shape expected by OpenAI
 *   4. Call the OpenAI Chat Completions API (via openaiClient adapter)
 *   5. Return a clean, normalised response object
 *   6. Handle and reclassify all OpenAI / network errors into AppErrors
 *
 * All methods are async/await.  The class is exported as a singleton so
 * the underlying OpenAI client is only instantiated once at boot.
 *
 * Reusable methods:
 *   buildSystemMessage(agent)               → { role:'system', content }
 *   buildUserMessage(userPrompt)            → { role:'user', content }
 *   buildHistoryMessages(conversationTurns) → [{ role, content }, ...]
 *   buildMessages(agent, history, prompt)   → full messages array
 *   complete(messages, options)             → { content, usage }
 *   generateResponse(agent, prompt, history)→ { aiResponse, usage }
 */

'use strict';

const OpenAI   = require('openai');
const AppError = require('../../domain/errors/AppError');
const { env }  = require('../../config/env');

class OpenAIService {
  constructor() {
    const clientOptions = { apiKey: env.OPENAI_API_KEY };

    if (env.OPENAI_BASE_URL) {
      clientOptions.baseURL = env.OPENAI_BASE_URL;

      // Azure OpenAI requires the key in an 'api-key' header in addition
      // to (or instead of) the standard Authorization: Bearer header.
      clientOptions.defaultHeaders = {
        'api-key': env.OPENAI_API_KEY,
      };

      console.log(`[OpenAI] Using custom endpoint: ${env.OPENAI_BASE_URL}`);
    }

    this._client = new OpenAI(clientOptions);
  }

  // ── Message builders ──────────────────────────────────────────────────────

  /**
   * Build the system message from an Agent's systemPrompt field.
   *
   * @param {{ systemPrompt: string }} agent
   * @returns {{ role: 'system', content: string }}
   */
  buildSystemMessage(agent) {
    if (!agent?.systemPrompt) {
      throw new AppError('Agent must have a systemPrompt', 400);
    }
    return { role: 'system', content: agent.systemPrompt.trim() };
  }

  /**
   * Build a single user message object.
   *
   * @param {string} userPrompt
   * @returns {{ role: 'user', content: string }}
   */
  buildUserMessage(userPrompt) {
    if (!userPrompt?.trim()) {
      throw new AppError('userPrompt must not be empty', 400);
    }
    return { role: 'user', content: userPrompt.trim() };
  }

  /**
   * Convert an array of past Conversation turns into the flat
   * [user, assistant, user, assistant, ...] history format OpenAI expects.
   *
   * @param {Array<{ userPrompt: string, aiResponse: string }>} turns
   *        Ordered oldest → newest
   * @returns {Array<{ role: 'user'|'assistant', content: string }>}
   */
  buildHistoryMessages(turns = []) {
    return turns.flatMap((turn) => [
      { role: 'user',      content: turn.userPrompt },
      { role: 'assistant', content: turn.aiResponse  },
    ]);
  }

  /**
   * Assemble the complete messages array for an OpenAI request.
   *
   * Final shape:
   *   [ system, user₁, assistant₁, ..., userN, assistantN, userNew ]
   *
   * @param {{ systemPrompt: string }} agent
   * @param {Array<{ userPrompt: string, aiResponse: string }>} history
   *        Ordered oldest → newest (slice the context window before calling)
   * @param {string} userPrompt  — the new user turn
   * @returns {Array<{ role: string, content: string }>}
   */
  buildMessages(agent, history, userPrompt) {
    return [
      this.buildSystemMessage(agent),
      ...this.buildHistoryMessages(history),
      this.buildUserMessage(userPrompt),
    ];
  }

  // ── Core API call ─────────────────────────────────────────────────────────

  /**
   * Call OpenAI Chat Completions with an already-assembled messages array.
   * Reusable for any scenario where you have built the messages yourself.
   *
   * @param {Array<{ role: string, content: string }>} messages
   * @param {object} [options]
   * @param {string} [options.model='gpt-4o']
   * @param {number} [options.temperature=0.7]
   * @param {number} [options.max_tokens=1024]
   * @returns {Promise<{ content: string, usage: object }>}
   * @throws {AppError}
   */
  async complete(messages, options = {}) {
    const {
      model       = 'gpt-4o',
      temperature = 0.7,
      max_tokens  = 1024,
    } = options;

    try {
      const completion = await this._client.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens,
      });

      const content = completion.choices[0]?.message?.content ?? '';
      const usage   = completion.usage ?? {};

      return { content, usage };
    } catch (err) {
      throw this._handleError(err);
    }
  }

  // ── Primary entry point ───────────────────────────────────────────────────

  /**
   * Full pipeline: receive agent + userPrompt → return AI response.
   *
   * Steps:
   *   1. Validate agent and userPrompt
   *   2. Build the full messages array (system + history + user)
   *   3. Call OpenAI via complete()
   *   4. Return { aiResponse, usage }
   *
   * @param {{ systemPrompt: string, model: string, temperature: number, maxTokens: number }} agent
   * @param {string} userPrompt
   * @param {Array<{ userPrompt: string, aiResponse: string }>} [history=[]]
   *        Ordered oldest → newest; caller should pre-slice to context window
   * @returns {Promise<{ aiResponse: string, usage: object }>}
   * @throws {AppError}
   */
  async generateResponse(agent, userPrompt, history = []) {
    // 1. Guard — validate inputs before hitting the API
    if (!agent)       throw new AppError('Agent is required',      400);
    if (!userPrompt)  throw new AppError('userPrompt is required', 400);

    // 2. Assemble messages
    const messages = this.buildMessages(agent, history, userPrompt);

    // 3. Call OpenAI
    const { content: aiResponse, usage } = await this.complete(messages, {
      model:       agent.model,
      temperature: agent.temperature,
      max_tokens:  agent.maxTokens,
    });

    // 4. Return normalised result
    return { aiResponse, usage };
  }

  // ── Error handling ────────────────────────────────────────────────────────

  /**
   * Normalise an OpenAI SDK error into an AppError with the correct HTTP
   * status code.  Called internally by complete().
   *
   * Error map:
   *   401 → 502  Invalid API key (upstream config problem)
   *   429 → 429  Rate limit / quota exceeded
   *   503 → 503  OpenAI service unavailable
   *   500 → 502  Unexpected OpenAI server error
   *   else → 502 Generic upstream error
   *
   * @param {Error} err
   * @returns {AppError}
   */
  _handleError(err) {
    const status = err.status ?? err.statusCode;

    if (status === 401) {
      return new AppError(
        'OpenAI authentication failed — check your API key',
        502
      );
    }
    if (status === 429) {
      return new AppError(
        'OpenAI rate limit exceeded — please wait a moment and try again',
        429
      );
    }
    if (status === 503) {
      return new AppError(
        'OpenAI service is temporarily unavailable',
        503
      );
    }
    if (status === 500) {
      return new AppError(
        'OpenAI encountered an internal error — please retry',
        502
      );
    }

    // Network errors, timeouts, or unknown SDK errors
    return new AppError(
      `OpenAI request failed: ${err.message}`,
      502
    );
  }
}

// Export a singleton — one client instance for the process lifetime
module.exports = new OpenAIService();
