// scripts/fixAgentFormGenerator.js
// Adds missing state + businessRequirement default + AI Generator JSX section
'use strict';
const fs = require('fs');
const path = require('path');
const f = path.join(__dirname, '../../frontend/src/components/agents/AgentForm.jsx');
let c = fs.readFileSync(f, 'utf8');

// ── 1. Add missing state variables after selectedTemplateId ──────────────────
if (!c.includes("const [generating")) {
  c = c.replace(
    "  const [selectedTemplateId, setSelectedTemplateId] = useState(null);\n\n  const isEdit",
    [
      "  const [selectedTemplateId, setSelectedTemplateId] = useState(null);",
      "  const [generating,         setGenerating]         = useState(false);",
      "  const [generatedMeta,      setGeneratedMeta]      = useState(null);",
      "  const [genError,           setGenError]           = useState(null);",
      "",
      "  const isEdit",
    ].join('\n')
  );
  console.log('Added state variables');
} else {
  console.log('State variables already exist');
}

// ── 2. Add businessRequirement to DEFAULT ────────────────────────────────────
// There may be two DEFAULT objects; update both
const oldDefault = "  name:         '',\n  description:  '',\n  systemPrompt: '',\n  model:        'gpt-4o',\n  temperature:  0.7,\n  maxTokens:    1024,\n};";
const newDefault = "  name:                '',\n  description:         '',\n  systemPrompt:        '',\n  businessRequirement: '',\n  model:               'gpt-4o',\n  temperature:         0.7,\n  maxTokens:           1024,\n};";

let count = 0;
while (c.includes(oldDefault)) {
  c = c.replace(oldDefault, newDefault);
  count++;
}
console.log(`Updated DEFAULT object (${count} occurrence(s))`);

// ── 3. Add MUI imports if not already present ────────────────────────────────
if (!c.includes('Alert,') && !c.includes("'Alert'")) {
  c = c.replace(
    "  Box, TextField, MenuItem, Slider, Typography,\n  Button, Stack, CircularProgress, InputAdornment,\n  Chip, Divider,",
    "  Box, TextField, MenuItem, Slider, Typography,\n  Button, Stack, CircularProgress, InputAdornment,\n  Chip, Divider, Alert, Collapse, List, ListItem, ListItemIcon, ListItemText,"
  );
  console.log('Added MUI imports');
} else {
  console.log('MUI imports already extended');
}

// ── 4. Insert AI Generator JSX before the System Prompt section ──────────────
// Find the System Prompt comment line
const SYSTEM_PROMPT_MARKER = "        {/* \u00e2\u201d\u20ac\u00e2\u201d\u20ac System Prompt \u00e2\u201d\u20ac\u00e2\u201d\u20ac */}";

if (c.includes(SYSTEM_PROMPT_MARKER) && !c.includes('Business Requirement')) {
  const GENERATOR_JSX = `
        {/* \u2500\u2500 AI Prompt Generator \u2500\u2500 */}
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
              helperText={\`\${(form.businessRequirement || '').length}/2000 \xb7 Describe the goal \u2014 the AI will craft the system prompt\`}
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
                ? '\u21bb Regenerate AI Prompt'
                : '\u2728 Generate AI Prompt'}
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
                    \u2713 System prompt and temperature have been auto-filled below. Edit freely.
                  </Typography>
                </Box>
              )}
            </Collapse>
          </Box>
        )}

`;
  c = c.replace(SYSTEM_PROMPT_MARKER, GENERATOR_JSX + SYSTEM_PROMPT_MARKER);
  console.log('Inserted AI Generator JSX section');
} else if (c.includes('Business Requirement')) {
  console.log('JSX section already exists');
} else {
  console.log('ERROR: Could not find System Prompt marker!');
}

// ── 5. Also add ThermostatIcon import if missing ─────────────────────────────
if (!c.includes('ThermostatIcon')) {
  c = c.replace(
    "import AutoFixHighIcon    from '@mui/icons-material/AutoFixHigh';",
    "import AutoFixHighIcon    from '@mui/icons-material/AutoFixHigh';\nimport ThermostatIcon     from '@mui/icons-material/Thermostat';"
  );
  console.log('Added ThermostatIcon import');
}

fs.writeFileSync(f, c, 'utf8');
console.log('\nDone. Lines:', c.split('\n').length);
