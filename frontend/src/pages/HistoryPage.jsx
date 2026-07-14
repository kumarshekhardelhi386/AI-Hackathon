/**
 * src/pages/HistoryPage.jsx
 *
 * Conversation history browser.
 *
 * Sections:
 *   1. Toolbar  — agent selector + search input + stats chip
 *   2. Table    — Date | Agent | Prompt | Response  (MUI Table, sticky header)
 *   3. Pagination — rows per page (5 / 10 / 25) + prev/next
 *   4. Detail Dialog — click any row to read the full prompt & response
 *
 * Data flow:
 *   • GET /api/v1/agents         → populate agent dropdown
 *   • GET /api/v1/history/:id    → load turns for selected agent
 *   • Search and pagination are client-side (no extra API calls)
 */

import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Stack, Chip, Alert, LinearProgress,
  TextField, MenuItem, InputAdornment,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, TableSortLabel,
  Paper, Skeleton, Tooltip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Divider, Avatar,
} from '@mui/material';
import SearchIcon         from '@mui/icons-material/Search';
import HistoryIcon        from '@mui/icons-material/History';
import SmartToyIcon       from '@mui/icons-material/SmartToy';
import ChatIcon           from '@mui/icons-material/Chat';
import OpenInFullIcon     from '@mui/icons-material/OpenInFull';
import ContentCopyIcon    from '@mui/icons-material/ContentCopy';
import CheckIcon          from '@mui/icons-material/Check';
import CalendarTodayIcon  from '@mui/icons-material/CalendarToday';

import { listAgents }  from '@/services/agentService';
import { getHistory }  from '@/services/chatService';

// ── Constants ─────────────────────────────────────────────────────────────────
const ROWS_OPTIONS  = [5, 10, 25];
const MODEL_COLOR   = {
  'gpt-4o':        '#6C63FF',
  'gpt-4o-mini':   '#00BCD4',
  'gpt-3.5-turbo': '#FF9800',
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });

const truncate = (str = '', max = 90) =>
  str.length > max ? str.slice(0, max - 1) + '…' : str;

// ── Loading skeleton rows ─────────────────────────────────────────────────────
const SkeletonRows = ({ count = 5 }) =>
  Array.from({ length: count }).map((_, i) => (
    <TableRow key={i}>
      {[120, '100%', '100%'].map((w, j) => (
        <TableCell key={j}>
          <Skeleton width={w} height={18} />
        </TableCell>
      ))}
      <TableCell><Skeleton width={28} height={28} variant="circular" /></TableCell>
    </TableRow>
  ));

// ── Detail dialog ─────────────────────────────────────────────────────────────
const DetailDialog = ({ turn, agentName, open, onClose }) => {
  const [copied, setCopied] = useState(null);

  const copy = (text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    });
  };

  if (!turn) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper' } }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Avatar
            sx={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #6C63FF 0%, #4B44CC 100%)',
            }}
          >
            <SmartToyIcon sx={{ fontSize: 18, color: '#fff' }} />
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              {agentName}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <CalendarTodayIcon sx={{ fontSize: 12, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.disabled">
                {formatDate(turn.createdAt)} · {formatTime(turn.createdAt)}
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2.5 }}>
        {/* User prompt */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="overline" color="text.secondary" letterSpacing={1.4}>
            User Prompt
          </Typography>
          <Tooltip title={copied === 'prompt' ? 'Copied!' : 'Copy'}>
            <IconButton size="small" onClick={() => copy(turn.userPrompt, 'prompt')}>
              {copied === 'prompt'
                ? <CheckIcon sx={{ fontSize: 15, color: 'success.main' }} />
                : <ContentCopyIcon sx={{ fontSize: 15 }} />}
            </IconButton>
          </Tooltip>
        </Stack>
        <Box
          sx={{
            p: 2, borderRadius: 2, mb: 3,
            bgcolor: 'rgba(108,99,255,0.08)',
            border: '1px solid rgba(108,99,255,0.2)',
          }}
        >
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.75 }}>
            {turn.userPrompt}
          </Typography>
        </Box>

        {/* AI response */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="overline" color="text.secondary" letterSpacing={1.4}>
            AI Response
          </Typography>
          <Tooltip title={copied === 'response' ? 'Copied!' : 'Copy'}>
            <IconButton size="small" onClick={() => copy(turn.aiResponse, 'response')}>
              {copied === 'response'
                ? <CheckIcon sx={{ fontSize: 15, color: 'success.main' }} />
                : <ContentCopyIcon sx={{ fontSize: 15 }} />}
            </IconButton>
          </Tooltip>
        </Stack>
        <Box
          sx={{
            p: 2, borderRadius: 2,
            bgcolor: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            maxHeight: 340,
            overflowY: 'auto',
          }}
        >
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.75 }}>
            {turn.aiResponse}
          </Typography>
        </Box>
      </DialogContent>

      <Divider />
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} variant="outlined" size="small">Close</Button>
      </DialogActions>
    </Dialog>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
const HistoryPage = () => {
  const navigate = useNavigate();

  // Data state
  const [agents,       setAgents]       = useState([]);
  const [selectedId,   setSelectedId]   = useState('');
  const [turns,        setTurns]        = useState([]);
  const [agentMap,     setAgentMap]     = useState({});

  // Loading / error
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [turnsLoading,  setTurnsLoading]  = useState(false);
  const [error,         setError]         = useState(null);

  // Table controls
  const [search,      setSearch]      = useState('');
  const [page,        setPage]        = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortDir,     setSortDir]     = useState('desc');   // date sort direction

  // Detail dialog
  const [dialogTurn, setDialogTurn] = useState(null);

  // ── Load agents on mount ───────────────────────────────────────────────────
  useEffect(() => {
    listAgents()
      .then((data) => {
        setAgents(data);
        const map = Object.fromEntries(data.map((a) => [a._id, a]));
        setAgentMap(map);
        if (data.length > 0) setSelectedId(data[0]._id);
      })
      .catch((err) => setError(err.message))
      .finally(() => setAgentsLoading(false));
  }, []);

  // ── Load history when agent changes ───────────────────────────────────────
  useEffect(() => {
    if (!selectedId) return;
    setTurnsLoading(true);
    setError(null);
    setPage(0);
    setSearch('');

    getHistory(selectedId)
      .then(setTurns)
      .catch((err) => setError(err.message))
      .finally(() => setTurnsLoading(false));
  }, [selectedId]);

  // ── Derived data: search + sort ────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const base = q
      ? turns.filter(
          (t) =>
            t.userPrompt.toLowerCase().includes(q) ||
            t.aiResponse.toLowerCase().includes(q)
        )
      : turns;

    return [...base].sort((a, b) => {
      const diff = new Date(a.createdAt) - new Date(b.createdAt);
      return sortDir === 'asc' ? diff : -diff;
    });
  }, [turns, search, sortDir]);

  // Paginated slice
  const paginated = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]
  );

  const selectedAgent = agentMap[selectedId];
  const accent        = MODEL_COLOR[selectedAgent?.model] ?? '#6C63FF';

  const handleSort = () => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(0);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <Box>

      {/* ── Page header ── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }}
        justifyContent="space-between" spacing={1.5} mb={3}>
        <Box>
          <Stack direction="row" alignItems="center" spacing={1} mb={0.25}>
            <HistoryIcon sx={{ color: 'primary.main', fontSize: 22 }} />
            <Typography variant="h5" fontWeight={700}>Conversation History</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Browse, search, and review all past AI conversations.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ChatIcon />}
          onClick={() => navigate('/chat')}
        >
          Open Chat
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      {/* ── Toolbar ── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mb={2} alignItems={{ sm: 'center' }}>

        {/* Agent dropdown */}
        <TextField
          select
          label="Agent"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          size="small"
          disabled={agentsLoading || agents.length === 0}
          sx={{ minWidth: 220 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SmartToyIcon sx={{ fontSize: 16, color: accent }} />
              </InputAdornment>
            ),
          }}
        >
          {agents.map((a) => (
            <MenuItem key={a._id} value={a._id}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    width: 8, height: 8, borderRadius: '50%',
                    bgcolor: MODEL_COLOR[a.model] ?? '#6C63FF',
                    flexShrink: 0,
                  }}
                />
                <Typography variant="body2">{a.name}</Typography>
                <Typography variant="caption" color="text.disabled">({a.model})</Typography>
              </Stack>
            </MenuItem>
          ))}
        </TextField>

        {/* Search */}
        <TextField
          size="small"
          placeholder="Search prompts & responses…"
          value={search}
          onChange={handleSearchChange}
          disabled={turnsLoading || !selectedId}
          sx={{ flexGrow: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
        />

        {/* Result count chip */}
        {!turnsLoading && selectedId && (
          <Chip
            label={
              search
                ? `${filtered.length} of ${turns.length} turns`
                : `${turns.length} turn${turns.length !== 1 ? 's' : ''}`
            }
            size="small"
            sx={{
              bgcolor: `${accent}18`, color: accent,
              border: `1px solid ${accent}40`, fontWeight: 600,
              flexShrink: 0,
            }}
          />
        )}
      </Stack>

      {turnsLoading && <LinearProgress sx={{ mb: 1, borderRadius: 1 }} />}

      {/* ── Table ── */}
      <Paper
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}
      >
        <TableContainer sx={{ maxHeight: 520 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.03)',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    fontWeight: 700,
                    width: 150,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <TableSortLabel
                    active
                    direction={sortDir}
                    onClick={handleSort}
                  >
                    Date & Time
                  </TableSortLabel>
                </TableCell>

                <TableCell
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.03)',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    fontWeight: 700,
                    width: '40%',
                  }}
                >
                  User Prompt
                </TableCell>

                <TableCell
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.03)',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    fontWeight: 700,
                  }}
                >
                  AI Response
                </TableCell>

                <TableCell
                  align="center"
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.03)',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    width: 52,
                  }}
                />
              </TableRow>
            </TableHead>

            <TableBody>
              {turnsLoading ? (
                <SkeletonRows count={rowsPerPage} />
              ) : paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                    <HistoryIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1, display: 'block', mx: 'auto' }} />
                    <Typography variant="body2" color="text.disabled">
                      {search ? `No turns match "${search}"` : 'No conversation history yet.'}
                    </Typography>
                    {!search && (
                      <Button
                        size="small" variant="outlined" sx={{ mt: 2 }}
                        onClick={() => navigate('/chat')}
                        startIcon={<ChatIcon />}
                      >
                        Start a Conversation
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((turn, idx) => (
                  <TableRow
                    key={turn._id ?? idx}
                    hover
                    sx={{
                      cursor: 'pointer',
                      '&:hover .expand-btn': { opacity: 1 },
                      '&:last-child td': { borderBottom: 0 },
                    }}
                    onClick={() => setDialogTurn(turn)}
                  >
                    {/* Date column */}
                    <TableCell sx={{ verticalAlign: 'top', py: 1.5 }}>
                      <Typography variant="caption" fontWeight={600} color="text.primary" display="block">
                        {formatDate(turn.createdAt)}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        {formatTime(turn.createdAt)}
                      </Typography>
                    </TableCell>

                    {/* Prompt column */}
                    <TableCell sx={{ verticalAlign: 'top', py: 1.5 }}>
                      <Typography
                        variant="body2"
                        color="text.primary"
                        sx={{ lineHeight: 1.6 }}
                      >
                        <HighlightText text={truncate(turn.userPrompt, 120)} query={search} />
                      </Typography>
                    </TableCell>

                    {/* Response column */}
                    <TableCell sx={{ verticalAlign: 'top', py: 1.5 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.6 }}
                      >
                        <HighlightText text={truncate(turn.aiResponse, 120)} query={search} />
                      </Typography>
                    </TableCell>

                    {/* Expand button */}
                    <TableCell align="center" sx={{ verticalAlign: 'top', py: 1.25 }}>
                      <Tooltip title="View full turn">
                        <IconButton
                          size="small"
                          className="expand-btn"
                          onClick={(e) => { e.stopPropagation(); setDialogTurn(turn); }}
                          sx={{
                            opacity: 0,
                            transition: 'opacity 0.15s',
                            color: 'text.secondary',
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          <OpenInFullIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* ── Pagination ── */}
        {!turnsLoading && filtered.length > 0 && (
          <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
            <TablePagination
              component="div"
              count={filtered.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={ROWS_OPTIONS}
              labelRowsPerPage="Rows:"
              sx={{
                '& .MuiTablePagination-toolbar': { minHeight: 48 },
                '& .MuiTablePagination-select': { fontSize: '0.8rem' },
                '& .MuiTablePagination-displayedRows': {
                  fontSize: '0.8rem', color: 'text.secondary',
                },
              }}
            />
          </Box>
        )}
      </Paper>

      {/* ── Detail dialog ── */}
      <DetailDialog
        open={Boolean(dialogTurn)}
        turn={dialogTurn}
        agentName={selectedAgent?.name ?? 'Agent'}
        onClose={() => setDialogTurn(null)}
      />
    </Box>
  );
};

// ── Search highlight helper ───────────────────────────────────────────────────
const HighlightText = ({ text, query }) => {
  if (!query.trim()) return text;

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, i) =>
    regex.test(part) ? (
      <Box
        key={i}
        component="mark"
        sx={{
          bgcolor: 'rgba(108,99,255,0.3)',
          color: 'primary.light',
          borderRadius: '2px',
          px: '2px',
        }}
      >
        {part}
      </Box>
    ) : part
  );
};

export default HistoryPage;
