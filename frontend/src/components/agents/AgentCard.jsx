/**
 * src/components/agents/AgentCard.jsx
 *
 * Reusable agent summary card.
 *
 * Displays:
 *   • Agent name + model badge (colour-coded per model)
 *   • Description (2-line clamp)
 *   • Created date (human-readable)
 *   • Open Chat button (primary CTA)
 *   • Edit / Delete icon actions
 *
 * Props:
 *   agent     {object}    — Agent document from the API
 *   onChat    {function}  — called with the full agent object
 *   onEdit    {function}  — called with agent._id
 *   onDelete  {function}  — called with the full agent object
 */

import React from 'react';
import {
  Card, CardContent, CardActions,
  Typography, Chip, Stack, IconButton,
  Tooltip, Avatar, Box, Button, Divider,
} from '@mui/material';
import SmartToyIcon      from '@mui/icons-material/SmartToy';
import ChatIcon          from '@mui/icons-material/Chat';
import EditIcon          from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

// ── Helpers ───────────────────────────────────────────────────────────────────

const MODEL_META = {
  'gpt-4o':        { color: '#6C63FF', badge: 'GPT-4o',        label: 'Most capable'   },
  'gpt-4o-mini':   { color: '#00BCD4', badge: 'GPT-4o Mini',   label: 'Fast & efficient' },
  'gpt-3.5-turbo': { color: '#FF9800', badge: 'GPT-3.5 Turbo', label: 'Legacy'          },
};

const formatDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

// ── Component ─────────────────────────────────────────────────────────────────

const AgentCard = ({ agent, onChat, onEdit, onDelete }) => {
  const meta   = MODEL_META[agent.model] ?? { color: '#6C63FF', badge: agent.model, label: '' };
  const accent = meta.color;

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        transition: 'border-color 0.22s, box-shadow 0.22s, transform 0.22s',
        '&:hover': {
          borderColor: `${accent}55`,
          boxShadow: `0 8px 32px ${accent}1A`,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1, pb: 1 }}>

        {/* ── Header row: avatar + name + model badge ── */}
        <Stack direction="row" alignItems="flex-start" spacing={1.5} mb={1.5}>
          <Avatar
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,
              background: `linear-gradient(135deg, ${accent} 0%, ${accent}99 100%)`,
              boxShadow: `0 4px 12px ${accent}44`,
            }}
          >
            <SmartToyIcon sx={{ fontSize: 22, color: '#fff' }} />
          </Avatar>

          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              noWrap
              color="text.primary"
              lineHeight={1.3}
            >
              {agent.name}
            </Typography>

            <Stack direction="row" alignItems="center" spacing={0.75} mt={0.4}>
              <Chip
                label={meta.badge}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  bgcolor: `${accent}18`,
                  color: accent,
                  border: `1px solid ${accent}40`,
                  letterSpacing: '0.02em',
                }}
              />
              {meta.label && (
                <Typography variant="caption" color="text.disabled" noWrap>
                  {meta.label}
                </Typography>
              )}
            </Stack>
          </Box>
        </Stack>

        {/* ── Description ── */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.65,
            minHeight: 42,
            mb: 2,
          }}
        >
          {agent.description || 'No description provided.'}
        </Typography>

        <Divider sx={{ mb: 1.75 }} />

        {/* ── Created date ── */}
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <CalendarTodayIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
          <Typography variant="caption" color="text.disabled">
            Created&nbsp;
            <Box component="span" sx={{ color: 'text.secondary', fontWeight: 500 }}>
              {formatDate(agent.createdAt)}
            </Box>
          </Typography>
        </Stack>

      </CardContent>

      {/* ── Actions ── */}
      <CardActions sx={{ px: 2, pb: 2, pt: 0.5, gap: 1 }}>
        {/* Primary CTA */}
        <Button
          variant="contained"
          size="small"
          startIcon={<ChatIcon sx={{ fontSize: '16px !important' }} />}
          onClick={() => onChat?.(agent)}
          sx={{
            flexGrow: 1,
            bgcolor: accent,
            boxShadow: `0 2px 10px ${accent}44`,
            '&:hover': {
              bgcolor: accent,
              boxShadow: `0 4px 18px ${accent}66`,
            },
          }}
        >
          Open Chat
        </Button>

        {/* Secondary actions */}
        <Tooltip title="Edit agent">
          <IconButton
            size="small"
            onClick={() => onEdit?.(agent._id)}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
            }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Delete agent">
          <IconButton
            size="small"
            onClick={() => onDelete?.(agent)}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              '&:hover': { borderColor: 'error.main', color: 'error.main' },
            }}
          >
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
};

export default AgentCard;

