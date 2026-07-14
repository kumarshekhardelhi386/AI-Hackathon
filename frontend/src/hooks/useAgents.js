/**
 * src/hooks/useAgents.js
 *
 * Custom hook that manages the full agents list lifecycle:
 * fetch on mount, loading/error states, and refetch after mutations.
 *
 * Usage:
 *   const { agents, loading, error, refetch } = useAgents();
 */

import { useState, useEffect, useCallback } from 'react';
import { listAgents } from '@/services/agentService';

const useAgents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAgents();
      setAgents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { agents, loading, error, refetch: fetch };
};

export default useAgents;
