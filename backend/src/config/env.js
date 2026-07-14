/**
 * src/config/env.js
 *
 * Central environment configuration.
 * All process.env access is funnelled through this module — no other file
 * reads process.env directly.
 *
 * Variables are loaded from backend/.env by dotenv (called in server.js).
 *
 * USE_MOCK_DB=true   → in-memory store (default, no MongoDB required)
 * USE_MOCK_DB=false  → MongoDB via Mongoose (requires MONGODB_URI)
 */

'use strict';

const env = {
  NODE_ENV:        process.env.NODE_ENV       || 'development',
  PORT:            parseInt(process.env.PORT, 10) || 5000,
  OPENAI_API_KEY:  process.env.OPENAI_API_KEY || '',
  // Optional: override the default https://api.openai.com/v1 endpoint.
  // Use this for Azure OpenAI, local proxies, or compatible APIs.
  OPENAI_BASE_URL: process.env.OPENAI_BASE_URL || '',
  CORS_ORIGIN:     process.env.CORS_ORIGIN    || 'http://localhost:5173',
  USE_MOCK_DB: process.env.USE_MOCK_DB !== 'false',
  MONGODB_URI: process.env.MONGODB_URI || '',
};

/**
 * Validate that all required environment variables are present.
 * Called once during server start-up.
 */
const validate = () => {
  // OPENAI_API_KEY is always required
  const required = ['OPENAI_API_KEY'];

  // MONGODB_URI is only required when using the real database
  if (!env.USE_MOCK_DB) {
    required.push('MONGODB_URI');
  }

  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `[Config] Missing required environment variables: ${missing.join(', ')}`
    );
  }
};

module.exports = { env, validate };
