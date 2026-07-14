/**
 * src/pages/CreateAgentPage.jsx
 *
 * Two-column layout:
 *   Left  — validated AgentForm
 *   Right — live preview card (updates as the user types)
 *
 * On success → global toast notification → redirect to /agents
 * On error   → inline Alert with the API error message
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Alert, IconButton, Grid,
  Card, CardContent, Stack, Chip, Avatar,
  Divider, LinearProgress,
} from '@mui/material';
import ArrowBackIcon      from '@mui/icons-material/ArrowBack';
import SmartToyIcon       from '@mui/icons-material/SmartToy';
import AutoAwesomeIcon    from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon    from '@mui/icons-material/CheckCircle';

import AgentForm        from '@/components/agents/AgentForm';
import { useToast }     from '@/context/ToastContext';
import { createAgent }  from '@/services/agentService';

// Model accent colours (matches AgentForm)
const MODEL_COLOR = {
  'gpt-4o':       '#6C63FF',
  'gpt-4o-mini':  '#00BCD4',
  'gpt-3.5-turbo':'#FF9800',
};

// ── Live preview card ─────────────────────────────────────────────────────────
const AgentPreview = ({ values }) => {
  const accent  = MODEL_COLOR[values.model] ?? '#6C63FF';
  const isEmpty = !values.name && !values.systemPrompt;

  return (
    <Card
      elevation={0}
      sx={{
        position: 'sticky',
        top: 88,
        border: '1px solid',
        borderColor: isEmpty ? 'divider' : `${accent}44`,
        borderRadius: 3,
        transition: 'border-color 0.3s',
        background: isEmpty
          ? 'transparent'
          : `linear-gradient(135deg, ${accent}0A 0%, transparent 60%)`,
      }}
    >
      <CardContent>
        {/* Header */}
        <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
          <Avatar
            sx={{
              width: 42, height: 42,
              background: isEmpty
                ? 'rgba(255,255,255,0.05)'
                : `linear-gradient(135deg, ${accent} 0%, ${accent}99 100%)`,
            }}
          >
            <SmartToyIcon sx={{ fontSize: 22, color: isEmpty ? 'text.disabled' : '#fff' }} />
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              color={isEmpty ? 'text.disabled' : 'text.primary'}
              noWrap
            >
              {values.name || 'Agent name…'}
            </Typography>
            <Chip
              label={values.model}
              size="small"
              sx={{
                height: 18, fontSize: '0.65rem', fontWeight: 600,
                bgcolor: `${accent}18`, color: accent,
                border: `1px solid ${accent}40`,
              }}
            />
          </Box>
        </Stack>

        {/* Description */}
        {values.description && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.6 }}>
            {values.description}
          </Typography>
        )}

        <Divider sx={{ mb: 1.5 }} />

        {/* System prompt preview */}
        <Typography variant="caption" color="text.disabled" display="block" mb={0.5}>
          System Prompt
        </Typography>
        <Box
          sx={{
            p: 1.5, borderRadius: 2,
            bgcolor: 'rgba(255,255,255,0.03)',
            border: '1px solid',
            borderColor: 'divider',
            maxHeight: 160,
            overflowY: 'auto',
          }}
        >
          <Typography
            variant="caption"
            color={values.systemPrompt ? 'text.secondary' : 'text.disabled'}
            sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
          >
            {values.systemPrompt || 'Your system prompt will appear here…'}
          </Typography>
        </Box>

        {/* Settings row */}
        <Stack direction="row" spacing={1} mt={1.5} flexWrap="wrap" useFlexGap>
          <Chip
            label={`Temp ${values.temperature?.toFixed(1)}`}
            size="small"
            variant="outlined"
            sx={{ fontSize: '0.65rem', height: 20 }}
          />
          <Chip
            label={`${values.maxTokens} tokens`}
            size="small"
            variant="outlined"
            sx={{ fontSize: '0.65rem', height: 20 }}
          />
        </Stack>
      </CardContent>
    </Card>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const CreateAgentPage = () => {
  const navigate = useNavigate();
  const toast    = useToast();

  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState(null);
  const [previewData, setPreviewData] = useState({
    name: '', description: '', systemPrompt: '',
    model: 'gpt-4o', temperature: 0.7, maxTokens: 1024,
  });

  const handleChange = (data) => setPreviewData(data);

  const handleSubmit = async (data) => {
    setLoading(true);
    setError(null);
    try {
      await createAgent(data);
      toast.success('Agent created successfully!');
      navigate('/agents');
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto' }}>

      {/* ── Page header ── */}
      <Stack direction="row" alignItems="center" spacing={1} mb={1}>
        <IconButton onClick={() => navigate('/agents')} size="small" sx={{ mr: 0.5 }}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography variant="h5" fontWeight={700} lineHeight={1.2}>
            Create New Agent
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Configure your AI agent and connect it to OpenAI.
          </Typography>
        </Box>
      </Stack>

      {loading && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* ── Two-column layout ── */}
      <Grid container spacing={3} alignItems="flex-start">

        {/* Left — form */}
        <Grid item xs={12} md={7}>
          <Card
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
          >
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              <Stack direction="row" alignItems="center" spacing={1} mb={3}>
                <AutoAwesomeIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="subtitle1" fontWeight={700}>
                  Agent Configuration
                </Typography>
              </Stack>

              <AgentForm
                onSubmit={handleSubmit}
                onChange={handleChange}
                loading={loading}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Right — live preview */}
        <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Typography
            variant="overline"
            color="text.secondary"
            letterSpacing={1.5}
            display="block"
            mb={1}
          >
            Live Preview
          </Typography>
          <AgentPreview values={previewData} />

          {/* Tips card */}
          <Card
            elevation={0}
            sx={{ mt: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1.5}>
                TIPS FOR A GREAT SYSTEM PROMPT
              </Typography>
              {[
                'Start with the agent\'s role: "You are a…"',
                'Specify the tone: formal, friendly, concise.',
                'Define what it should NOT do.',
                'Give an example if the task is complex.',
              ].map((tip, i) => (
                <Stack key={i} direction="row" spacing={1} alignItems="flex-start" mb={1}>
                  <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main', mt: 0.25, flexShrink: 0 }} />
                  <Typography variant="caption" color="text.secondary">{tip}</Typography>
                </Stack>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Success snackbar removed — global ToastProvider handles it ── */}
    </Box>
  );
};

export default CreateAgentPage;
