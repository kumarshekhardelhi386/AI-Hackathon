/**
 * src/components/agents/AgentForm.jsx
 *
 * Shared form for Create and Edit agent pages.
 * Handles all client-side validation before calling onSubmit.
 *
 * Props:
 *   initialValues  {object|null}  â€” pre-fill for edit mode (null = create mode)
 *   onSubmit       {function}     â€” called with validated form data
 *   loading        {boolean}      â€” disables submit during async save
 */

import React, { useState } from 'react';
import {
  Box, TextField, MenuItem, Slider, Typography,
  Button, Stack, CircularProgress, InputAdornment,
  Chip, Divider, Collapse, Alert,
  List, ListItem, ListItemIcon, ListItemText,
} from '@mui/material';
import SmartToyIcon       from '@mui/icons-material/SmartToy';
import AutoFixHighIcon    from '@mui/icons-material/AutoFixHigh';
import CheckIcon          from '@mui/icons-material/Check';
import BlockIcon          from '@mui/icons-material/Block';
import ThermostatIcon     from '@mui/icons-material/Thermostat';
import AutoAwesomeIcon    from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon    from '@mui/icons-material/CheckCircle';

import TemplateSelector   from '@/components/agents/TemplateSelector';
import { generatePrompt }  from '@/services/agentService';

// â”€â”€ Model catalogue â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const MODELS = [
  {
    value:       'gpt-4o',
    label:       'GPT-4o',
    description: 'Most capable â€” best reasoning & instruction following',
    badge:       'Recommended',
    badgeColor:  '#6C63FF',
  },
  {
    value:       'gpt-4o-mini',
    label:       'GPT-4o Mini',
    description: 'Fast & cost-effective â€” great for simple tasks',
    badge:       'Fast',
    badgeColor:  '#00BCD4',
  },
  {
    value:       'gpt-3.5-turbo',
    label:       'GPT-3.5 Turbo',
    description: 'Legacy model â€” lower cost, reduced accuracy',
    badge:       'Legacy',
    badgeColor:  '#FF9800',
  },
];

// â”€â”€ Defaults â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DEFAULT = {
  name:         '',
  description:  '',
  systemPrompt: '',
  model:        'gpt-4o',
  temperature:  0.7,
  maxTokens:    1024,
};

// â”€â”€ Validation rules â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const validate = (form) => {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = 'Agent name is required.';
  } else if (form.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (form.name.trim().length > 80) {
    errors.name = 'Name must be at most 80 characters.';
  }

  if (form.description.length > 300) {
    errors.description = 'Description must be at most 300 characters.';
  }

  if (!form.systemPrompt.trim()) {
    errors.systemPrompt = 'System prompt is required.';
  } else if (form.systemPrompt.trim().length < 10) {
    errors.systemPrompt = 'System prompt must be at least 10 characters.';
  } else if (form.systemPrompt.trim().length > 4000) {
    errors.systemPrompt = 'System prompt must be at most 4000 characters.';
  }

  const tokens = parseInt(form.maxTokens, 10);
  if (isNaN(tokens) || tokens < 1 || tokens > 4096) {
    errors.maxTokens = 'Max tokens must be between 1 and 4096.';
  }

  return errors;
};

// â”€â”€ Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AgentForm = ({ initialValues = null, onSubmit, onChange, loading = false }) => {
  const [form,               setForm]               = useState(initialValues ?? DEFAULT);
  const [errors,             setErrors]             = useState({});
  const [touched,            setTouched]            = useState({});
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [generating,         setGenerating]         = useState(false);
  const [genError,           setGenError]           = useState(null);
  const [generatedMeta,      setGeneratedMeta]      = useState(null);

  const isEdit = Boolean(initialValues);

  // Apply a full template — replaces all form fields at once
  const applyTemplate = (template) => {
    if (!template) {
      // "Blank" selected — reset to defaults
      setSelectedTemplateId(null);
      const next = { ...DEFAULT };
      setForm(next);
      setErrors({});
      setTouched({});
      onChange?.(next);
      return;
    }
    setSelectedTemplateId(template.id);
    const next = {
      name:         template.fields.name,
      description:  template.fields.description,
      systemPrompt: template.fields.systemPrompt,
      model:        template.fields.model,
      temperature:  template.fields.temperature,
      maxTokens:    template.fields.maxTokens,
    };
    setForm(next);
    setErrors({});
    setTouched({});
    onChange?.(next);
  };

  // Update a single field, clear its error, and notify parent for live preview
  const setField = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      onChange?.(next);
      return next;
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Temperature slider — also notifies parent
  const setTemperature = (_, v) =>
    setForm((prev) => { const next = { ...prev, temperature: v }; onChange?.(next); return next; });

  // Mark field as touched on blur to show error only after interaction
  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldErrors = validate({ ...form });
    if (fieldErrors[field]) {
      setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }));
    }
  };

  // Call the AI Prompt Generator endpoint
  const handleGenerate = async () => {
    if (!form.businessRequirement.trim()) return;
    setGenerating(true);
    setGenError(null);
    setGeneratedMeta(null);
    try {
      const result = await generatePrompt({
        name:                form.name.trim()        || undefined,
        description:         form.description.trim() || undefined,
        businessRequirement: form.businessRequirement.trim(),
      });

      // Auto-fill system prompt + temperature with the AI suggestions
      setForm((prev) => {
        const next = {
          ...prev,
          systemPrompt: result.systemPrompt,
          temperature:  result.suggestedTemperature,
        };
        onChange?.(next);
        return next;
      });
      setErrors((prev) => ({ ...prev, systemPrompt: undefined }));
      setGeneratedMeta({
        role:         result.role,
        capabilities: result.capabilities,
        limitations:  result.limitations,
        temperature:  result.suggestedTemperature,
      });
    } catch (err) {
      setGenError(err.message || 'Failed to generate prompt. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const allErrors = validate(form);
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      // Mark all fields as touched so errors are visible
      setTouched({ name: true, description: true, systemPrompt: true, maxTokens: true });
      return;
    }
    onSubmit({
      name:         form.name.trim(),
      description:  form.description.trim(),
      systemPrompt: form.systemPrompt.trim(),
      model:        form.model,
      temperature:  form.temperature,
      maxTokens:    parseInt(form.maxTokens, 10),
    });
  };

  const selectedModel = MODELS.find((m) => m.value === form.model);
  const promptLen     = form.systemPrompt.length;
  const promptNearMax = promptLen > 3500;

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={3.5}>
        {/* ── Template selector (create mode only) ── */}
        {!isEdit && (
          <>
            <TemplateSelector
              selectedId={selectedTemplateId}
              onSelect={applyTemplate}
            />
            <Divider />
          </>
        )}
        {/* â”€â”€ Agent Name â”€â”€ */}
        <TextField
          label="Agent Name"
          value={form.name}
          onChange={setField('name')}
          onBlur={handleBlur('name')}
          required
          error={touched.name && Boolean(errors.name)}
          helperText={
            touched.name && errors.name
              ? errors.name
              : `${form.name.length}/80 Â· e.g. "Customer Support Bot"`
          }
          inputProps={{ maxLength: 80 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SmartToyIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
          FormHelperTextProps={{
            sx: { color: touched.name && errors.name ? 'error.main' : 'text.disabled' },
          }}
        />

        {/* â”€â”€ Description â”€â”€ */}
        <TextField
          label="Description"
          value={form.description}
          onChange={setField('description')}
          onBlur={handleBlur('description')}
          multiline
          rows={2}
          error={touched.description && Boolean(errors.description)}
          helperText={
            touched.description && errors.description
              ? errors.description
              : `${form.description.length}/300 Â· Optional â€” shown on the agents list`
          }
          inputProps={{ maxLength: 300 }}
          FormHelperTextProps={{
            sx: { color: touched.description && errors.description ? 'error.main' : 'text.disabled' },
          }}
        />

        {/* â”€â”€ Model Dropdown â”€â”€ */}
        <Box>
          <TextField
            select
            fullWidth
            label="AI Model"
            value={form.model}
            onChange={setField('model')}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AutoAwesomeIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                </InputAdornment>
              ),
            }}
          >
            {MODELS.map((m) => (
              <MenuItem key={m.value} value={m.value}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%">
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{m.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{m.description}</Typography>
                  </Box>
                  <Chip
                    label={m.badge}
                    size="small"
                    sx={{
                      ml: 1, height: 18, fontSize: '0.6rem', fontWeight: 700,
                      bgcolor: `${m.badgeColor}22`, color: m.badgeColor,
                      border: `1px solid ${m.badgeColor}44`, flexShrink: 0,
                    }}
                  />
                </Stack>
              </MenuItem>
            ))}
          </TextField>

          {/* Selected model info bar */}
          {selectedModel && (
            <Box
              sx={{
                mt: 1, px: 1.5, py: 1, borderRadius: 2,
                bgcolor: `${selectedModel.badgeColor}0F`,
                border: `1px solid ${selectedModel.badgeColor}22`,
                display: 'flex', alignItems: 'center', gap: 1,
              }}
            >
              <CheckCircleIcon sx={{ fontSize: 14, color: selectedModel.badgeColor }} />
              <Typography variant="caption" color="text.secondary">
                {selectedModel.description}
              </Typography>
            </Box>
          )}
        </Box>


        {/* ── AI Prompt Generator ── */}
        {!isEdit && (
          <Box
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: '1px solid',
              borderColor: generatedMeta ? 'rgba(124,109,250,0.4)' : 'divider',
              bgcolor: generatedMeta ? 'rgba(124,109,250,0.05)' : 'rgba(255,255,255,0.02)',
              transition: 'border-color 0.2s, background-color 0.2s',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1} mb={2}>
              <AutoFixHighIcon sx={{ color: 'primary.main', fontSize: 18 }} />
              <Typography variant="subtitle2" fontWeight={700}>
                AI Prompt Generator
              </Typography>
              <Chip label="Optional" size="small" sx={{ height: 18, fontSize: '0.62rem', ml: 0.5 }} />
            </Stack>

            <TextField
              label="Business Requirement"
              value={form.businessRequirement || ''}
              onChange={setField('businessRequirement')}
              multiline
              rows={3}
              fullWidth
              placeholder="Describe what this agent should do, who it serves, and what problems it should solve."
              helperText={`${(form.businessRequirement || '').length}/2000 · Describe the goal — the AI will craft the system prompt`}
              inputProps={{ maxLength: 2000 }}
              FormHelperTextProps={{ sx: { color: 'text.disabled' } }}
              sx={{ mb: 2 }}
            />

            <Button
              variant={generatedMeta ? 'outlined' : 'contained'}
              startIcon={
                generating
                  ? <CircularProgress size={14} color="inherit" />
                  : <AutoFixHighIcon />
              }
              onClick={handleGenerate}
              disabled={!form.businessRequirement?.trim() || generating}
              size="small"
              sx={{ mb: genError || generatedMeta ? 2 : 0 }}
            >
              {generating
                ? 'Generating...'
                : generatedMeta
                ? '↻ Regenerate AI Prompt'
                : '✨ Generate AI Prompt'}
            </Button>

            {genError && (
              <Alert severity="error" onClose={() => setGenError(null)} sx={{ mt: 1 }}>
                {genError}
              </Alert>
            )}

            <Collapse in={Boolean(generatedMeta)} unmountOnExit>
              {generatedMeta && (
                <Box
                  sx={{
                    mt: 2, p: 2, borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(124,109,250,0.2)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                    <Chip
                      icon={<AutoFixHighIcon style={{ fontSize: 13 }} />}
                      label={`Role: ${generatedMeta.role}`}
                      size="small"
                      sx={{ bgcolor: 'rgba(124,109,250,0.15)', color: 'primary.light', fontWeight: 600, height: 22 }}
                    />
                    <Chip
                      icon={<ThermostatIcon style={{ fontSize: 13 }} />}
                      label={`Temp: ${generatedMeta.temperature}`}
                      size="small"
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.7rem' }}
                    />
                  </Stack>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    {generatedMeta.capabilities?.length > 0 && (
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" color="success.main" fontWeight={700} display="block" mb={0.5}>
                          CAPABILITIES
                        </Typography>
                        <List dense disablePadding>
                          {generatedMeta.capabilities.map((cap, i) => (
                            <ListItem key={i} disableGutters sx={{ py: 0.25 }}>
                              <ListItemIcon sx={{ minWidth: 22 }}>
                                <CheckIcon sx={{ fontSize: 13, color: 'success.main' }} />
                              </ListItemIcon>
                              <ListItemText
                                primary={cap}
                                primaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                    {generatedMeta.limitations?.length > 0 && (
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" color="error.main" fontWeight={700} display="block" mb={0.5}>
                          LIMITATIONS
                        </Typography>
                        <List dense disablePadding>
                          {generatedMeta.limitations.map((lim, i) => (
                            <ListItem key={i} disableGutters sx={{ py: 0.25 }}>
                              <ListItemIcon sx={{ minWidth: 22 }}>
                                <BlockIcon sx={{ fontSize: 13, color: 'error.main' }} />
                              </ListItemIcon>
                              <ListItemText
                                primary={lim}
                                primaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                  </Stack>

                  <Typography variant="caption" color="primary.main" sx={{ mt: 1, display: 'block', fontStyle: 'italic' }}>
                    ✓ System prompt and temperature have been auto-filled below. Edit freely.
                  </Typography>
                </Box>
              )}
            </Collapse>
          </Box>
        )}

        {/* â”€â”€ System Prompt â”€â”€ */}
        <Box>
          <TextField
            label="System Prompt"
            value={form.systemPrompt}
            onChange={setField('systemPrompt')}
            onBlur={handleBlur('systemPrompt')}
            required
            fullWidth
            multiline
            rows={6}
            error={touched.systemPrompt && Boolean(errors.systemPrompt)}
            helperText={
              touched.systemPrompt && errors.systemPrompt
                ? errors.systemPrompt
                : 'Instructions the AI follows in every conversation.'
            }
            inputProps={{ maxLength: 4000 }}
            placeholder={'Example:\n"You are a friendly customer support agent for Acme Corp. Always be polite, concise, and helpful. If you cannot answer a question, escalate to a human agent."'}
            FormHelperTextProps={{
              sx: { color: touched.systemPrompt && errors.systemPrompt ? 'error.main' : 'text.disabled' },
            }}
          />
          {/* Character counter */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
            <Typography
              variant="caption"
              sx={{ color: promptNearMax ? 'warning.main' : 'text.disabled' }}
            >
              {promptLen} / 4000
            </Typography>
          </Box>
        </Box>

        <Divider />

        {/* â”€â”€ Advanced Settings â”€â”€ */}
        <Box>
          <Typography variant="overline" color="text.secondary" letterSpacing={1.5}>
            Advanced Settings
          </Typography>

          <Stack spacing={3} mt={1.5}>
            {/* Temperature */}
            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                <Typography variant="body2" fontWeight={600} color="text.primary">
                  Temperature
                </Typography>
                <Chip
                  label={form.temperature.toFixed(1)}
                  size="small"
                  sx={{ bgcolor: 'primary.dark', color: 'primary.light', fontWeight: 700, minWidth: 44 }}
                />
              </Stack>
              <Slider
                value={form.temperature}
                onChange={setTemperature}
                min={0} max={2} step={0.1}
                marks={[
                  { value: 0,   label: '0 Â· Precise'   },
                  { value: 1,   label: '1'               },
                  { value: 2,   label: '2 Â· Creative'   },
                ]}
                sx={{ mt: 1 }}
              />
              <Typography variant="caption" color="text.disabled">
                Lower = more deterministic responses Â· Higher = more varied
              </Typography>
            </Box>

            {/* Max Tokens */}
            <TextField
              label="Max Tokens"
              type="number"
              value={form.maxTokens}
              onChange={setField('maxTokens')}
              onBlur={handleBlur('maxTokens')}
              error={touched.maxTokens && Boolean(errors.maxTokens)}
              helperText={
                touched.maxTokens && errors.maxTokens
                  ? errors.maxTokens
                  : 'Maximum tokens the model may generate per reply (1â€“4096).'
              }
              inputProps={{ min: 1, max: 4096 }}
              FormHelperTextProps={{
                sx: { color: touched.maxTokens && errors.maxTokens ? 'error.main' : 'text.disabled' },
              }}
            />
          </Stack>
        </Box>

        {/* â”€â”€ Submit â”€â”€ */}
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          sx={{ py: 1.5, fontSize: '1rem', mt: 1 }}
        >
          {loading ? 'Savingâ€¦' : isEdit ? 'Save Changes' : 'Create Agent'}
        </Button>

      </Stack>
    </Box>
  );
};

export default AgentForm;
