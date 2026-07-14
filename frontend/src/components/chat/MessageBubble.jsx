/**
 * src/components/chat/MessageBubble.jsx
 *
 * Renders a single chat message.
 *
 * Props:
 *   role      {'user'|'assistant'}
 *   content   {string}
 *   timestamp {string|Date}  — ISO string, shown below the bubble
 *   agentName {string}       — displayed under the AI avatar
 */

import React from 'react';
import { Box, Typography, Avatar, Stack } from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon   from '@mui/icons-material/Person';

const formatTime = (ts) => {
  if (!ts) return '';
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });
};

const MessageBubble = ({ role, content, timestamp, agentName = 'Agent' }) => {
  const isUser = role === 'user';

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        alignItems: 'flex-end',
        gap: 1.25,
        mb: 2.5,
        px: { xs: 0, sm: 1 },
      }}
    >
      {/* AI avatar — left side */}
      {!isUser && (
        <Box sx={{ flexShrink: 0, mb: 0.25 }}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              background: 'linear-gradient(135deg, #6C63FF 0%, #4B44CC 100%)',
              boxShadow: '0 2px 8px rgba(108,99,255,0.4)',
            }}
          >
            <SmartToyIcon sx={{ fontSize: 16, color: '#fff' }} />
          </Avatar>
        </Box>
      )}

      {/* Bubble + timestamp column */}
      <Stack
        alignItems={isUser ? 'flex-end' : 'flex-start'}
        sx={{ maxWidth: { xs: '85%', sm: '72%' } }}
      >
        {/* Sender label */}
        <Typography
          variant="caption"
          fontWeight={600}
          color="text.disabled"
          sx={{ mb: 0.4, px: 0.5 }}
        >
          {isUser ? 'You' : agentName}
        </Typography>

        {/* Message bubble */}
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderRadius: isUser
              ? '18px 18px 4px 18px'
              : '18px 18px 18px 4px',
            background: isUser
              ? 'linear-gradient(135deg, #6C63FF 0%, #4B44CC 100%)'
              : 'rgba(255,255,255,0.06)',
            border: isUser ? 'none' : '1px solid rgba(255,255,255,0.08)',
            boxShadow: isUser
              ? '0 4px 16px rgba(108,99,255,0.3)'
              : '0 2px 8px rgba(0,0,0,0.2)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: isUser ? '#fff' : 'text.primary',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              lineHeight: 1.7,
            }}
          >
            {content}
          </Typography>
        </Box>

        {/* Timestamp */}
        {timestamp && (
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ mt: 0.4, px: 0.5, fontSize: '0.68rem' }}
          >
            {formatTime(timestamp)}
          </Typography>
        )}
      </Stack>

      {/* User avatar — right side */}
      {isUser && (
        <Box sx={{ flexShrink: 0, mb: 0.25 }}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          </Avatar>
        </Box>
      )}
    </Box>
  );
};

export default MessageBubble;

