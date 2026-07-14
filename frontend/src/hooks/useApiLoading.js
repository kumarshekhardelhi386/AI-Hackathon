/**
 * src/hooks/useApiLoading.js
 *
 * React hook that subscribes to ApiService's loading state for a given key.
 *
 * Usage:
 *   import useApiLoading from '@/hooks/useApiLoading';
 *   import { LOADING_KEYS } from '@/services/apiService';
 *
 *   const loading = useApiLoading(LOADING_KEYS.GET_AGENTS);
 *
 * Returns true while the corresponding ApiService method is in-flight,
 * false otherwise.  The component re-renders only when the value changes,
 * not on every subscriber notification.
 */

import { useState, useEffect } from 'react';
import apiService from '@/services/apiService';

const useApiLoading = (key) => {
  const [loading, setLoading] = useState(() => apiService.isLoading(key));

  useEffect(() => {
    // Sync with any in-flight state that started before mount
    setLoading(apiService.isLoading(key));

    const unsubscribe = apiService.subscribe(({ key: changedKey, loading: value }) => {
      if (changedKey === key) setLoading(value);
    });

    return unsubscribe;
  }, [key]);

  return loading;
};

export default useApiLoading;
