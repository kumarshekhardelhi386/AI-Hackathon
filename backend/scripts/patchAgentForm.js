// scripts/patchAgentForm.js — patches AgentForm.jsx to add the AI Prompt Generator
'use strict';
const fs   = require('fs');
const path = require('path');

const f = path.join(__dirname, '../../frontend/src/components/agents/AgentForm.jsx');
let c = fs.readFileSync(f, 'utf8');

// ── 1. Add generatePrompt import ─────────────────────────────────────────────
c = c.replace(
  "import TemplateSelector   from '@/components/agents/TemplateSelector';",
  "import TemplateSelector   from '@/components/agents/TemplateSelector';\nimport { generatePrompt }  from '@/services/agentService';"
);

// ── 2. Extend DEFAULT with businessRequirement ────────────────────────────────
c = c.replace(
  "const DEFAULT = {\n  name:         '',\n  description:  '',\n  systemPrompt: '',\n  model:        'gpt-4o',\n  temperature:  0.7,\n  maxTokens:    1024,\n};",
  "const DEFAULT = {\n  name:                '',\n  description:         '',\n  systemPrompt:        '',\n  model:               'gpt-4o',\n  temperature:         0.7,\n  maxTokens:           1024,\n  businessRequirement: '',\n};"
);

// ── 3. Add generating/generatedMeta state after selectedTemplateId ────────────
c = c.replace(
  "  const [selectedTemplateId, setSelectedTemplateId] = useState(null);\n\n  const isEdit = Boolean(initialValues);",
  [
    "  const [selectedTemplateId, setSelectedTemplateId] = useState(null);",
    "  const [generating,         setGenerating]         = useState(false);",
    "  const [generatedMeta,      setGeneratedMeta]      = useState(null);",
    "  const [genError,           setGenError]           = useState(null);",
    "",
    "  const isEdit = Boolean(initialValues);",
  ].join('\n')
);

// ── 4. Extend applyTemplate to also clear generatedMeta ──────────────────────
c = c.replace(
  "    setSelectedTemplateId(null);\n      const next = { ...DEFAULT };",
  "    setSelectedTemplateId(null);\n      setGeneratedMeta(null);\n      const next = { ...DEFAULT };"
);

// ── 5. Add handleGenerate function after handleBlur ──────────────────────────
const handleGenerateFn = `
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
`;

c = c.replace(
  "\n  const handleSubmit = (e) => {",
  handleGenerateFn + "\n  const handleSubmit = (e) => {"
);

// ── 6. Include businessRequirement in submitted data ────────────────────────
c = c.replace(
  "    onSubmit({\n      name:         form.name.trim(),\n      description:  form.description.trim(),\n      systemPrompt: form.systemPrompt.trim(),\n      model:        form.model,\n      temperature:  form.temperature,\n      maxTokens:    parseInt(form.maxTokens, 10),\n    });",
  "    onSubmit({\n      name:                form.name.trim(),\n      description:         form.description.trim(),\n      systemPrompt:        form.systemPrompt.trim(),\n      model:               form.model,\n      temperature:         form.temperature,\n      maxTokens:           parseInt(form.maxTokens, 10),\n      businessRequirement: form.businessRequirement?.trim() || undefined,\n    });"
);

// ── 7. Add new MUI imports ───────────────────────────────────────────────────
c = c.replace(
  "import {\n  Box, TextField, MenuItem, Slider, Typography,\n  Button, Stack, CircularProgress, InputAdornment,\n  Chip, Divider,\n} from '@mui/material';",
  "import {\n  Box, TextField, MenuItem, Slider, Typography,\n  Button, Stack, CircularProgress, InputAdornment,\n  Chip, Divider, Alert, Collapse, List, ListItem, ListItemIcon, ListItemText,\n} from '@mui/material';"
);

// ── 8. Add new MUI icon imports ───────────────────────────────────────────────
c = c.replace(
  "import SmartToyIcon       from '@mui/icons-material/SmartToy';",
  [
    "import SmartToyIcon       from '@mui/icons-material/SmartToy';",
    "import AutoFixHighIcon    from '@mui/icons-material/AutoFixHigh';",
    "import CheckIcon          from '@mui/icons-material/Check';",
    "import BlockIcon          from '@mui/icons-material/Block';",
    "import ThermostatIcon     from '@mui/icons-material/Thermostat';",
  ].join('\n')
);

// ── 9. Insert the AI Prompt Generator section before the System Prompt field ──
// Find the System Prompt TextField and insert before it
const PROMPT_SECTION = `
        {/* ── AI Prompt Generator ── */}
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
            placeholder={'Describe what this agent should do, who it serves, and what problems it should solve.\\n\\nExample: I need an agent to handle tier-1 customer support for a SaaS product. It should answer FAQs, guide users through common issues, and escalate complex problems.'}
            helperText=\`\${(form.businessRequirement || '').length}/2000 · Describe the goal — the AI will craft the system prompt\`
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

          {/* Error alert */}
          {genError && (
            <Alert severity="error" onClose={() => setGenError(null)} sx={{ mt: 1 }}>
              {genError}
            </Alert>
          )}

          {/* Generated metadata card */}
          <Collapse in={Boolean(generatedMeta)} unmountOnExit>
            {generatedMeta && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(124,109,250,0.2)',
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                  <Chip
                    icon={<AutoFixHighIcon style={{ fontSize: 13 }} />}
                    label={\`Role: \${generatedMeta.role}\`}
                    size="small"
                    sx={{ bgcolor: 'rgba(124,109,250,0.15)', color: 'primary.light', fontWeight: 600, height: 22 }}
                  />
                  <Chip
                    icon={<ThermostatIcon style={{ fontSize: 13 }} />}
                    label={\`Temp: \${generatedMeta.temperature}\`}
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
`;

// Insert before the System Prompt TextField (find its comment marker)
c = c.replace(
  "        {/* \u2500\u2500 System Prompt \u2500\u2500 */}",
  PROMPT_SECTION + "\n        {/* \u2500\u2500 System Prompt \u2500\u2500 */}"
);

fs.writeFileSync(f, c, 'utf8');
console.log('AgentForm.jsx patched successfully.');
console.log('Lines:', c.split('\n').length);
