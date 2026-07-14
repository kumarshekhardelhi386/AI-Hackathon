/**
 * src/infrastructure/openai/openaiClient.js
 *
 * Thin adapter around the official OpenAI Node.js SDK.
 *
 * Why a wrapper?
 *   • The rest of the codebase never imports `openai` directly — all AI
 *     calls go through this module, so the SDK can be swapped or mocked
 *     in tests without touching application logic.
 *   • Centralises error normalisation: OpenAI API errors are converted to
 *     AppError instances with meaningful HTTP status codes.
 *   • Provides a single place to add retry logic, rate-limit back-off, or
 *     request logging in the future.
 *
 * Exports:
 *   chat(messages, options) → { content, usage }
 */

'use strict';

const OpenAI = require('openai');
const AppError = require('../../domain/errors/AppError');
const { env } = require('../../config/env');

const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

/**
 * Call OpenAI Chat Completions and return a normalised result.
 *
 * @param {Array<{role: string, content: string}>} messages
 * @param {object} [options]
 * @param {string} [options.model='gpt-4o']
 * @param {number} [options.temperature=0.7]
 * @param {number} [options.max_tokens=1024]
 * @returns {Promise<{content: string, usage: object}>}
 * @throws {AppError}
 */
const chat = async (messages, options = {}) => {
  const {
    model = 'gpt-4o',
    temperature = 0.7,
    max_tokens = 1024,
  } = options;

  try {
    const completion = await client.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens,
    });

    const content = completion.choices[0]?.message?.content ?? '';
    const usage = completion.usage ?? {};

    return { content, usage };
  } catch (err) {
    // Map OpenAI status codes to application errors
    if (err.status === 401) throw new AppError('Invalid OpenAI API key', 502);
    if (err.status === 429) throw new AppError('OpenAI rate limit exceeded — please try again shortly', 429);
    if (err.status === 503) throw new AppError('OpenAI service unavailable', 503);

    // Surface the original message for all other errors
    throw new AppError(`OpenAI error: ${err.message}`, 502);
  }
};

module.exports = { chat };
