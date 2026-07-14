/**
 * src/components/agents/TemplateSelector.jsx
 *
 * Horizontal scrollable row of template cards shown above the Create
 * Agent form.  Clicking a card calls onSelect(template) so the parent
 * can fill the form fields.  A "Blank" card resets everything.
 *
 * Props:
 *   selectedId   {string|null}  — currently selected template id
 *   onSelect     {function}     — called with the full template object,
 *                                 or null when "Blank" is chosen
 */

import React from 'react';
import {
  Box, Typography, Stack, Chip, Tooltip,
  ButtonBase, Collapse,
} from '@mui/material';
import CheckIcon        from '@mui/icons-material/Check';
import AutoFixHighIcon  from '@mui/icons-material/AutoFixHigh';
import { AGENT_TEMPLATES } from '@/config/agentTemplates';

// ── Single template card ──────────────────────────────────────────────────────
const TemplateCard = ({ template, selected, onClick }) => (
  <ButtonBase
    onClick={onClick}
    focusRipple
    sx={{
      display: 'block',
      textAlign: 'left',
      flexShrink: 0,
      width: 175,
      borderRadius: '12px',
      outline: 'none',
    }}
  >
    <Box
      sx={{
        p: 2,
        height: '100%',
        borderRadius: '12px',
        border: '1.5px solid',
        borderColor: selected ? template.accent : 'rgba(255,255,255,0.08)',
        bgcolor: selected
          ? `${template.accent}12`
          : 'rgba(255,255,255,0.03)',
        transition: 'border-color 0.18s, background-color 0.18s, box-shadow 0.18s, transform 0.15s',
        boxShadow: selected
          ? `0 0 0 3px ${template.accent}28, 0 4px 16px rgba(0,0,0,0.25)`
          : '0 2px 8px rgba(0,0,0,0.18)',
        transform: selected ? 'translateY(-2px)' : 'none',
        '&:hover': {
          borderColor: selected ? template.accent : `${template.accent}66`,
          bgcolor: selected ? `${template.accent}16` : 'rgba(255,255,255,0.05)',
          transform: 'translateY(-2px)',
          boxShadow: `0 6px 20px rgba(0,0,0,0.28)`,
        },
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Selected tick */}
      {selected && (
        <Box
          sx={{
            position: 'absolute',
            top: 8, right: 8,
            width: 18, height: 18,
            borderRadius: '50%',
            bgcolor: template.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CheckIcon sx={{ fontSize: 11, color: '#fff' }} />
        </Box>
      )}

      {/* Emoji */}
      <Typography sx={{ fontSize: '1.625rem', lineHeight: 1, mb: 1.5 }}>
        {template.emoji}
      </Typography>

      {/* Label */}
      <Typography
        variant="body2"
        fontWeight={700}
        color={selected ? 'text.primary' : 'text.secondary'}
        sx={{ mb: 0.5, lineHeight: 1.3 }}
      >
        {template.label}
      </Typography>

      {/* Badge */}
      <Chip
        label={template.badge}
        size="small"
        sx={{
          height: 17,
          fontSize: '0.62rem',
          fontWeight: 600,
          bgcolor: `${template.accent}20`,
          color: template.accent,
          border: `1px solid ${template.accent}40`,
          borderRadius: '5px',
          mb: 1,
        }}
      />

      {/* Tagline */}
      <Typography
        variant="caption"
        color="text.disabled"
        sx={{
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          lineHeight: 1.5,
          fontSize: '0.7rem',
        }}
      >
        {template.tagline}
      </Typography>
    </Box>
  </ButtonBase>
);

// ── Blank card ────────────────────────────────────────────────────────────────
const BlankCard = ({ selected, onClick }) => (
  <ButtonBase
    onClick={onClick}
    focusRipple
    sx={{
      display: 'block',
      textAlign: 'left',
      flexShrink: 0,
      width: 140,
      borderRadius: '12px',
    }}
  >
    <Box
      sx={{
        p: 2,
        height: '100%',
        borderRadius: '12px',
        border: '1.5px dashed',
        borderColor: selected ? 'text.secondary' : 'rgba(255,255,255,0.1)',
        bgcolor: selected ? 'rgba(255,255,255,0.05)' : 'transparent',
        transition: 'all 0.18s',
        '&:hover': {
          borderColor: 'rgba(255,255,255,0.22)',
          bgcolor: 'rgba(255,255,255,0.04)',
        },
      }}
    >
      <Typography sx={{ fontSize: '1.4rem', lineHeight: 1, mb: 1.5 }}>✏️</Typography>
      <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ mb: 0.5 }}>
        Blank Agent
      </Typography>
      <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem', lineHeight: 1.5 }}>
        Start from scratch
      </Typography>
    </Box>
  </ButtonBase>
);

// ── Main component ────────────────────────────────────────────────────────────
const TemplateSelector = ({ selectedId, onSelect }) => {
  const selectedTemplate = AGENT_TEMPLATES.find((t) => t.id === selectedId);

  return (
    <Box>
      {/* Section header */}
      <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
        <AutoFixHighIcon sx={{ fontSize: 16, color: 'primary.main' }} />
        <Typography variant="overline" color="text.secondary" letterSpacing={1.4}>
          Start from a template
        </Typography>
        {selectedTemplate && (
          <Chip
            label={`${selectedTemplate.emoji} ${selectedTemplate.label} applied`}
            size="small"
            onDelete={() => onSelect(null)}
            sx={{
              ml: 'auto',
              height: 22,
              fontSize: '0.7rem',
              bgcolor: `${selectedTemplate.accent}18`,
              color: selectedTemplate.accent,
              border: `1px solid ${selectedTemplate.accent}40`,
            }}
          />
        )}
      </Stack>

      {/* Scrollable card row */}
      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          overflowX: 'auto',
          pb: 1.5,
          // Hide scrollbar but keep scroll functionality
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          // Fade edges
          maskImage: 'linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%)',
          mx: -0.5,
          px: 0.5,
        }}
      >
        {/* Blank / reset card */}
        <BlankCard
          selected={selectedId === null}
          onClick={() => onSelect(null)}
        />

        {/* Template cards */}
        {AGENT_TEMPLATES.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            selected={selectedId === template.id}
            onClick={() => onSelect(template)}
          />
        ))}
      </Box>

      {/* Applied template summary */}
      <Collapse in={Boolean(selectedTemplate)} unmountOnExit>
        <Box
          sx={{
            mt: 1.5,
            px: 2,
            py: 1.25,
            borderRadius: 2,
            bgcolor: `${selectedTemplate?.accent ?? '#7C6DFA'}0D`,
            border: '1px solid',
            borderColor: `${selectedTemplate?.accent ?? '#7C6DFA'}25`,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <CheckIcon
            sx={{ fontSize: 14, color: selectedTemplate?.accent ?? 'primary.main', flexShrink: 0 }}
          />
          <Typography variant="caption" color="text.secondary">
            <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {selectedTemplate?.label}
            </Box>
            {' '}template applied — all fields have been pre-filled. Edit anything you need.
          </Typography>
        </Box>
      </Collapse>
    </Box>
  );
};

export default TemplateSelector;
