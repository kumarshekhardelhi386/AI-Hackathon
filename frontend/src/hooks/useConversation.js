/**
 * src/hooks/useConversation.js
 *
 * Manages chat state for a single agent:
 *   â€¢ loads history on mount (GET /history/:agentId)
 *   â€¢ exposes send() which calls POST /chat and appends both turns
 *
 * Each "turn" from the API is { agentId, userPrompt, aiResponse, createdAt }.
 * This hook normalises turns into flat message objects
 * { id, role, content, timestamp } consumed by ChatWindow / MessageBubble.
 *
 * Usage:
 *   const { messages, loading, sending, error, send } = useConversation(agentId);
 */

import { useState, useEffect, useCallback } from 'react';
import { chat, getHistory } from '@/services/chatService';

/** Flatten one API turn into two message objects. */
const turnToMessages = (turn) => [
  {
    id:        `${turn._id}-user`,
    role:      'user',
    content:   turn.userPrompt,
    timestamp: turn.createdAt,
  },
  {
    id:        `${turn._id}-ai`,
    role:      'assistant',
    content:   turn.aiResponse,
    timestamp: turn.createdAt,
  },
];

const useConversation = (agentId) => {
  const [messages, setMessages] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [sending,  setSending]  = useState(false);
  const [error,    setError]    = useState(null);

  // Load history whenever the selected agent changes
  useEffect(() => {
    if (!agentId) { setMessages([]); return; }

    setLoading(true);
    setError(null);

    getHistory(agentId)
      .then((turns) => {
        // API returns newest-first â€” reverse for chronological display
        const sorted = [...turns].reverse();
        setMessages(sorted.flatMap(turnToMessages));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [agentId]);

  /**
   * Send a user prompt:
   *  1. Optimistically append the user message
   *  2. Call POST /chat
   *  3. Append the AI response
   *  4. On error, remove the optimistic message and surface the error
   */
  const send = useCallback(
    async (userPrompt) => {
      if (!agentId) return;

      const optimisticId = `optimistic-${Date.now()}`;
      const userMsg = {
        id:        optimisticId,
        role:      'user',
        content:   userPrompt,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setSending(true);
      setError(null);

      try {
        const turn = await chat(agentId, userPrompt);

        setMessages((prev) => {
          // Replace optimistic user message with the real one + add AI reply
          const without = prev.filter((m) => m.id !== optimisticId);
          return [...without, ...turnToMessages(turn)];
        });
      } catch (err) {
        // Roll back the optimistic message
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        setError(err.message);
      } finally {
        setSending(false);
      }
    },
    [agentId]
  );

  return { messages, loading, sending, error, send };
};

export default useConversation;
