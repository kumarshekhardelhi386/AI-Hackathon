/**
 * src/hooks/useApiCall.js
 *
 * Generic hook that wraps any ApiService method with local
 * loading + error state — useful for one-off mutations (form submits,
 * delete confirmations) where you don't need a shared loading indicator.
 *
 * Usage:
 *   const { execute, loading, error, reset } = useApiCall(
 *     (data) => apiService.createAgent(data)
 *   );
 *
 *   // In a form submit handler:
 *   const result = await execute(formData);
 *
 * Returns:
 *   execute(...args) — calls the fn, manages state, returns the result
 *   loading          — true while the call is in-flight
 *   error            — ApiError | null
 *   reset()          — clears error
 */

import { useState, useCallback } from 'react';

const useApiCall = (fn) => {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn(...args);
        return result;
      } catch (err) {
        setError(err);
        throw err;   // re-throw so the caller can also react (e.g. show a toast)
      } finally {
        setLoading(false);
      }
    },
    [fn]
  );

  const reset = useCallback(() => setError(null), []);

  return { execute, loading, error, reset };
};

export default useApiCall;
