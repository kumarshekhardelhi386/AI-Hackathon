/**
 * src/config/api.js
 *
 * Pre-configured Axios instance shared by all service modules.
 *
 * Base URL resolution (no hardcoded URLs):
 *   VITE_API_URL is read from the .env file at build/dev time.
 *   The /v1 version prefix is appended here so the env var stays clean.
 *
 *   .env example:   VITE_API_URL=http://localhost:5000/api
 *   Resolved to:    http://localhost:5000/api/v1
 *
 *   Fallback:       /api/v1  (uses Vite dev proxy when var is not set)
 *
 * Features
 * ────────
 * • Retry       Automatically retries safe, transient failures with
 *               exponential back-off + full jitter.
 *               POST requests are never retried (avoids duplicate AI calls).
 * • Errors      Normalises every error into a typed ApiError.
 */

import axios from 'axios';

// ── Base URL ───────────────────────────────────────────────────────────────────
// Derive from VITE_API_URL env var (set in .env / .env.example).
// Append '/v1' so services call /api/v1/* without knowing the host.
// Falls back to the relative proxy path when the variable is absent.
const API_BASE_URL =
  import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/v1`
    : '/api/v1';

// ── Retry configuration ──────────────────────────────────────────────────────────────

const RETRY_CONFIG = {
  maxRetries:  3,       // maximum number of retry attempts
  baseDelay:   300,     // initial delay in ms (doubles each attempt)
  maxDelay:    5_000,   // cap on retry delay
  // HTTP status codes that are safe to retry
  retryCodes:  new Set([408, 429, 500, 502, 503, 504]),
  // Only retry idempotent methods (never POST — avoids duplicate AI calls)
  retryMethods: new Set(['get', 'put', 'patch', 'delete', 'head', 'options']),
};

/** Exponential back-off with full jitter: rand(0, min(cap, base * 2^attempt)) */
const retryDelay = (attempt) => {
  const exp = Math.min(RETRY_CONFIG.maxDelay, RETRY_CONFIG.baseDelay * 2 ** attempt);
  return Math.random() * exp;
};

const shouldRetry = (error, attempt) => {
  if (attempt >= RETRY_CONFIG.maxRetries) return false;

  const method = error.config?.method?.toLowerCase() ?? '';
  if (!RETRY_CONFIG.retryMethods.has(method)) return false;

  // Network / timeout errors (no response)
  if (!error.response) return true;

  return RETRY_CONFIG.retryCodes.has(error.response.status);
};

// ── Error types ───────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name    = 'ApiError';
    this.status  = status;  // HTTP status code (or null for network errors)
    this.code    = code;    // e.g. 'NETWORK_ERROR', 'TIMEOUT', 'SERVER_ERROR'
  }
}

const classifyError = (error) => {
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return new ApiError(
      'The request timed out. Please try again.',
      null,
      'TIMEOUT'
    );
  }
  if (!error.response) {
    return new ApiError(
      'Unable to reach the server. Check your connection.',
      null,
      'NETWORK_ERROR'
    );
  }

  const status  = error.response.status;
  const message =
    error.response.data?.error?.message ||
    error.response.data?.message ||
    error.message ||
    'An unexpected error occurred.';

  const code =
    status === 401 ? 'UNAUTHORIZED'   :
    status === 403 ? 'FORBIDDEN'      :
    status === 404 ? 'NOT_FOUND'      :
    status === 409 ? 'CONFLICT'       :
    status === 422 ? 'VALIDATION'     :
    status === 429 ? 'RATE_LIMITED'   :
    status >= 500  ? 'SERVER_ERROR'   : 'REQUEST_ERROR';

  return new ApiError(message, status, code);
};

// ── Axios instance ────────────────────────────────────────────────────────────

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor ───────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    // Attach retry counter to every outgoing request
    config.__retryCount = config.__retryCount ?? 0;
    return config;
  },
  (error) => Promise.reject(classifyError(error))
);

// ── Response interceptor ──────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  // Unwrap the { success, data } envelope — callers receive `data` directly
  (response) => response.data?.data ?? response.data,

  async (error) => {
    const config  = error.config;
    const attempt = config?.__retryCount ?? 0;

    // Retry if the error is transient and we have attempts remaining
    if (config && shouldRetry(error, attempt)) {
      config.__retryCount = attempt + 1;

      const delay = retryDelay(attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));

      // Log retries in development
      if (import.meta.env.DEV) {
        console.warn(
          `[API] Retry ${config.__retryCount}/${RETRY_CONFIG.maxRetries}` +
          ` — ${config.method?.toUpperCase()} ${config.url}` +
          ` (delay: ${Math.round(delay)}ms)`
        );
      }

      return apiClient(config);
    }

    return Promise.reject(classifyError(error));
  }
);

export default apiClient;

