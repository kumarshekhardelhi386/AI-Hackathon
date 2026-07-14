/**
 * src/pages/ChatPage.jsx
 *
 * Full chat interface.
 *
 * Layout:
 *   Left panel  (280px) — agent selector list
 *   Right panel (flex)  — ChatWindow for the selected agent
 *
 * Data flow:
 *   1. Fetch all agents on mount via GET /api/v1/agents
 *   2. User picks an agent → useConversation(agentId) loads history
 *      via GET /api/v1/history/:agentId
 *   3. User sends a message → POST /api/v1/chat → both turns appended
 *
 * Accepts optional router state { agentId } so the Dashboard's
 * "Open Chat" buttons can pre-select an agent.
 */

import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Box, Typography, List, ListItemButton, ListItemAvatar,
  ListItemText, Avatar, Skeleton, Stack, Chip, Divider,
  InputAdornment, TextField, Alert,
} from '@mui/material';
import SmartToyIcon  from '@mui/icons-material/SmartToy';
import SearchIcon    from '@mui/icons-material/Search';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import ChatWindow        from '@/components/chat/ChatWindow';
import useConversation   from '@/hooks/useConversation';
import { listAgents }    from '@/services/agentService';

// ── Model accent colours ───────────────────────────────────────────────────────
const MODEL_COLOR = {
  'gpt-4o':        '#6C63FF',
  'gpt-4o-mini':   '#00BCD4',
  'gpt-3.5-turbo': '#FF9800',
};

// ── Agent list panel ──────────────────────────────────────────────────────────
const AgentPanel = ({ agents, selectedId, onSelect, loading }) => {
  const [query, setQuery] = useState('');

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Box
      sx={{
        width: 280,
        flexShrink: 0,
        borderRight: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: 'rgba(255,255,255,0.01)',
      }}
    >
      {/* Panel header */}
      <Box sx={{ px: 2, pt: 2, pb: 1.5 }}>
        <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
          <AutoAwesomeIcon sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="subtitle2" fontWeight={700}>
            Agents
          </Typography>
          <Chip
            label={agents.length}
            size="small"
            sx={{ height: 18, fontSize: '0.65rem', ml: 'auto' }}
          />
        </Stack>

        {/* Search */}
        <TextField
          size="small"
          fullWidth
          placeholder="Search agents…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
            '& input': { fontSize: '0.82rem' },
          }}
        />
      </Box>

      <Divider />

      {/* Agent list */}
      <List dense disablePadding sx={{ overflowY: 'auto', flex: 1, py: 0.5 }}>
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Box key={i} sx={{ px: 2, py: 1.25 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Skeleton variant="circular" width={36} height={36} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton width="60%" height={14} />
                    <Skeleton width="40%" height={12} sx={{ mt: 0.5 }} />
                  </Box>
                </Stack>
              </Box>
            ))
          : filtered.length === 0
          ? (
              <Box sx={{ px: 2, py: 4, textAlign: 'center' }}>
                <Typography variant="caption" color="text.disabled">
                  No agents match "{query}"
                </Typography>
              </Box>
            )
          : filtered.map((agent) => {
              const accent   = MODEL_COLOR[agent.model] ?? '#6C63FF';
              const selected = agent._id === selectedId;

              return (
                <ListItemButton
                  key={agent._id}
                  selected={selected}
                  onClick={() => onSelect(agent)}
                  sx={{
                    mx: 0.75,
                    borderRadius: 2,
                    mb: 0.25,
                    transition: 'background 0.15s',
                    '&.Mui-selected': {
                      bgcolor: `${accent}18`,
                      borderLeft: `3px solid ${accent}`,
                      '&:hover': { bgcolor: `${accent}22` },
                    },
                  }}
                >
                  <ListItemAvatar sx={{ minWidth: 46 }}>
                    <Avatar
                      sx={{
                        width: 34, height: 34,
                        background: selected
                          ? `linear-gradient(135deg, ${accent} 0%, ${accent}99 100%)`
                          : 'rgba(255,255,255,0.07)',
                        boxShadow: selected ? `0 2px 8px ${accent}44` : 'none',
                      }}
                    >
                      <SmartToyIcon
                        sx={{ fontSize: 17, color: selected ? '#fff' : 'text.secondary' }}
                      />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography
                        variant="body2"
                        fontWeight={selected ? 700 : 500}
                        noWrap
                        color={selected ? 'text.primary' : 'text.secondary'}
                      >
                        {agent.name}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.disabled" noWrap>
                        {agent.model}
                      </Typography>
                    }
                  />
                </ListItemButton>
              );
            })}
      </List>
    </Box>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const ChatPage = () => {
  const location = useLocation();

  const [agents,          setAgents]          = useState([]);
  const [agentsLoading,   setAgentsLoading]   = useState(true);
  const [agentsError,     setAgentsError]     = useState(null);
  const [selectedAgent,   setSelectedAgent]   = useState(null);

  const { messages, loading: historyLoading, sending, error: chatError, send } =
    useConversation(selectedAgent?._id ?? null);

  // Load agents on mount
  useEffect(() => {
    listAgents()
      .then((data) => {
        setAgents(data);
        // Pre-select agent passed via router state (from Dashboard "Open Chat")
        if (location.state?.agentId) {
          const pre = data.find((a) => a._id === location.state.agentId);
          if (pre) setSelectedAgent(pre);
        }
      })
      .catch((err) => setAgentsError(err.message))
      .finally(() => setAgentsLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box
      sx={{
        display: 'flex',
        height: 'calc(100vh - 64px)',  // full height minus header
        overflow: 'hidden',
        mx: -3,                        // bleed to layout edge
        mt: -3,
      }}
    >
      {/* ── Left: agent selector ── */}
      {agentsError ? (
        <Box sx={{ width: 280, p: 2 }}>
          <Alert severity="error" sx={{ fontSize: '0.8rem' }}>{agentsError}</Alert>
        </Box>
      ) : (
        <AgentPanel
          agents={agents}
          selectedId={selectedAgent?._id}
          onSelect={setSelectedAgent}
          loading={agentsLoading}
        />
      )}

      {/* ── Right: chat window ── */}
      <ChatWindow
        agent={selectedAgent}
        messages={historyLoading ? [] : messages}
        sending={sending || historyLoading}
        error={chatError}
        onSend={send}
      />
    </Box>
  );
};

export default ChatPage;

