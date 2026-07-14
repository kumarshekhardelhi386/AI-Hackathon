/**
 * src/components/chat/ChatWindow.jsx
 *
 * Full chat panel: agent header + scrollable messages + input bar.
 *
 * Props:
 *   agent     {object|null}  â€” selected agent (for header display)
 *   messages  {Array}        â€” [{ role, content, timestamp }]
 *   sending   {boolean}      â€” shows animated typing dots
 *   error     {string|null}
 *   onSend    {function(content: string)}
 */

import React, { useRef, useEffect, useState } from 'react';
import {
  Box, TextField, IconButton, Typography,
  Alert, Stack, Avatar, Chip, Tooltip,
} from '@mui/material';
import SendIcon      from '@mui/icons-material/Send';
import SmartToyIcon  from '@mui/icons-material/SmartToy';
import ChatIcon      from '@mui/icons-material/Chat';
import MessageBubble from './MessageBubble';
import EmptyState    from '@/components/common/EmptyState';

// â”€â”€ Model accent colours â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const MODEL_COLOR = {
  'gpt-4o':        '#6C63FF',
  'gpt-4o-mini':   '#00BCD4',
  'gpt-3.5-turbo': '#FF9800',
};

// â”€â”€ Animated typing dots â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TypingIndicator = ({ agentName }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.25, mb: 2.5, px: 1 }}>
    <Avatar
      sx={{
        width: 32, height: 32, flexShrink: 0,
        background: 'linear-gradient(135deg, #6C63FF 0%, #4B44CC 100%)',
        boxShadow: '0 2px 8px rgba(108,99,255,0.4)',
      }}
    >
      <SmartToyIcon sx={{ fontSize: 16, color: '#fff' }} />
    </Avatar>

    <Box
      sx={{
        px: 2, py: 1.5,
        borderRadius: '18px 18px 18px 4px',
        bgcolor: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', gap: '5px',
      }}
    >
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          sx={{
            width: 7, height: 7, borderRadius: '50%',
            bgcolor: 'text.secondary',
            animationName: 'typingBounce',
            animationDuration: '1.2s',
            animationTimingFunction: 'ease-in-out',
            animationIterationCount: 'infinite',
            animationDelay: `${i * 0.18}s`,
            '@keyframes typingBounce': {
              '0%, 60%, 100%': { transform: 'translateY(0)', opacity: 0.4 },
              '30%':           { transform: 'translateY(-7px)', opacity: 1 },
            },
          }}
        />
      ))}
    </Box>

    <Typography variant="caption" color="text.disabled" sx={{ mb: 0.25 }}>
      {agentName} is typingâ€¦
    </Typography>
  </Box>
);

// â”€â”€ Agent header bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AgentHeader = ({ agent }) => {
  if (!agent) return null;
  const accent = MODEL_COLOR[agent.model] ?? '#6C63FF';

  return (
    <Box
      sx={{
        px: 3, py: 1.75,
        borderBottom: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        bgcolor: 'rgba(255,255,255,0.02)',
      }}
    >
      <Avatar
        sx={{
          width: 36, height: 36,
          background: `linear-gradient(135deg, ${accent} 0%, ${accent}99 100%)`,
          boxShadow: `0 2px 8px ${accent}44`,
        }}
      >
        <SmartToyIcon sx={{ fontSize: 18, color: '#fff' }} />
      </Avatar>

      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="subtitle2" fontWeight={700} noWrap color="text.primary">
          {agent.name}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'success.main' }} />
          <Typography variant="caption" color="text.secondary" noWrap>
            {agent.model} Â· Active
          </Typography>
        </Stack>
      </Box>

      <Chip
        label={agent.model}
        size="small"
        sx={{
          height: 20, fontSize: '0.62rem', fontWeight: 700,
          bgcolor: `${accent}18`, color: accent,
          border: `1px solid ${accent}40`,
        }}
      />
    </Box>
  );
};

// â”€â”€ Main component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ChatWindow = ({ agent, messages = [], sending = false, error, onSend }) => {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // Auto-scroll to latest message whenever messages or sending state changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = () => {
    const content = input.trim();
    if (!content || sending) return;
    setInput('');
    onSend(content);
    // Re-focus input after send
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = input.trim().length > 0 && !sending;

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        minWidth: 0,
      }}
    >
      {/* â”€â”€ Agent header â”€â”€ */}
      <AgentHeader agent={agent} />

      {/* â”€â”€ Messages area â”€â”€ */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          px: { xs: 2, sm: 3 },
          py: 2.5,
          // Custom scrollbar
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'rgba(255,255,255,0.1)',
            borderRadius: 3,
          },
        }}
      >
        {messages.length === 0 && !sending ? (
          <EmptyState
            icon={<ChatIcon sx={{ fontSize: 48, color: 'text.disabled' }} />}
            title={agent ? `Chat with ${agent.name}` : 'Select an agent'}
            description={
              agent
                ? 'Send a message below to start the conversation.'
                : 'Choose an agent from the left panel to begin chatting.'
            }
          />
        ) : (
          messages.map((msg, idx) => (
            <MessageBubble
              key={msg.id ?? idx}
              role={msg.role}
              content={msg.content}
              timestamp={msg.timestamp}
              agentName={agent?.name ?? 'Agent'}
            />
          ))
        )}

        {/* Animated typing indicator */}
        {sending && <TypingIndicator agentName={agent?.name ?? 'Agent'} />}

        {/* Auto-scroll anchor */}
        <div ref={bottomRef} />
      </Box>

      {/* â”€â”€ Error banner â”€â”€ */}
      {error && (
        <Alert
          severity="error"
          onClose={() => {}}
          sx={{ mx: 3, mb: 1, borderRadius: 2 }}
        >
          {error}
        </Alert>
      )}

      {/* â”€â”€ Input bar â”€â”€ */}
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255,255,255,0.015)',
        }}
      >
        <Stack direction="row" alignItems="flex-end" spacing={1}>
          <TextField
            inputRef={inputRef}
            fullWidth
            multiline
            maxRows={5}
            placeholder={
              agent
                ? `Message ${agent.name}â€¦ (Enter to send, Shift+Enter for new line)`
                : 'Select an agent to start chattingâ€¦'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sending || !agent}
            size="small"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                bgcolor: 'rgba(255,255,255,0.04)',
                transition: 'border-color 0.2s',
                '&.Mui-focused fieldset': { borderColor: 'primary.main' },
              },
            }}
          />

          <Tooltip title={canSend ? 'Send (Enter)' : ''} placement="top">
            <span>
              <IconButton
                onClick={handleSend}
                disabled={!canSend}
                sx={{
                  width: 42, height: 42, flexShrink: 0,
                  bgcolor: canSend ? 'primary.main' : 'rgba(255,255,255,0.05)',
                  color: canSend ? '#fff' : 'text.disabled',
                  borderRadius: 2.5,
                  transition: 'background-color 0.2s, transform 0.15s, box-shadow 0.2s',
                  '&:hover': canSend
                    ? {
                        bgcolor: 'primary.dark',
                        transform: 'scale(1.08)',
                        boxShadow: '0 4px 14px rgba(108,99,255,0.5)',
                      }
                    : {},
                  '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.05)' },
                }}
              >
                <SendIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>

        {/* Keyboard hint */}
        <Typography
          variant="caption"
          color="text.disabled"
          sx={{ display: 'block', mt: 0.75, textAlign: 'right', fontSize: '0.65rem' }}
        >
          Enter to send Â· Shift+Enter for new line
        </Typography>
      </Box>
    </Box>
  );
};

export default ChatWindow;
