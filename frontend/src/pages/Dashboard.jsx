/**
 * src/pages/Dashboard.jsx
 *
 * Main landing page shown at /dashboard.
 *
 * Sections:
 *   1. Hero header  â€” welcome message + quick stats
 *   2. Agent cards  â€” live data from GET /agents, Create Agent CTA
 *   3. Recent conversations â€” latest turns across all agents
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Stack,
  Chip,
  Skeleton,
  Avatar,
  Divider,
  Alert,
  IconButton,
  Tooltip,
  LinearProgress,
} from '@mui/material';
import AutoAwesomeIcon    from '@mui/icons-material/AutoAwesome';
import SmartToyIcon       from '@mui/icons-material/SmartToy';
import ChatIcon           from '@mui/icons-material/Chat';
import AddIcon            from '@mui/icons-material/Add';
import ArrowForwardIcon   from '@mui/icons-material/ArrowForward';
import AccessTimeIcon     from '@mui/icons-material/AccessTime';
import PsychologyIcon     from '@mui/icons-material/Psychology';
import BarChartIcon       from '@mui/icons-material/BarChart';
import EditIcon           from '@mui/icons-material/Edit';

import { listAgents }  from '@/services/agentService';
import { getHistory }  from '@/services/chatService';

// â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const MODEL_COLOR = {
  'gpt-4o':       '#6C63FF',
  'gpt-4o-mini':  '#00BCD4',
  'gpt-3.5-turbo':'#FF9800',
};

const relativeTime = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins  < 1)  return 'Just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

const truncate = (str = '', max = 72) =>
  str.length > max ? str.slice(0, max - 1) + 'â€¦' : str;

// â”€â”€ Sub-components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/** Animated gradient stat card */
const StatCard = ({ label, value, icon, accent }) => (
  <Card
    elevation={0}
    sx={{
      flex: 1,
      minWidth: 0,
      background: `linear-gradient(135deg, ${accent}18 0%, transparent 100%)`,
      border: '1px solid',
      borderColor: `${accent}30`,
      borderRadius: 3,
    }}
  >
    <CardContent sx={{ p: '18px !important' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography variant="h4" fontWeight={700} color="text.primary">
            {value}
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {label}
          </Typography>
        </Box>
        <Avatar sx={{ bgcolor: `${accent}22`, color: accent, width: 44, height: 44 }}>
          {icon}
        </Avatar>
      </Stack>
    </CardContent>
  </Card>
);

/** Single agent card with model badge, description, and actions */
const AgentCard = ({ agent, onChat, onEdit }) => {
  const accent = MODEL_COLOR[agent.model] ?? '#6C63FF';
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
        transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.2s',
        '&:hover': {
          borderColor: `${accent}55`,
          boxShadow: `0 8px 32px ${accent}18`,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        {/* Icon + name row */}
        <Stack direction="row" alignItems="center" spacing={1.5} mb={1.5}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              background: `linear-gradient(135deg, ${accent} 0%, ${accent}88 100%)`,
              fontSize: '1.1rem',
            }}
          >
            <SmartToyIcon sx={{ fontSize: 20 }} />
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={700} noWrap>
              {agent.name}
            </Typography>
            <Chip
              label={agent.model}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.65rem',
                bgcolor: `${accent}18`,
                color: accent,
                border: `1px solid ${accent}40`,
                fontWeight: 600,
              }}
            />
          </Box>
        </Stack>

        {/* Description */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.6,
            minHeight: 44,
          }}
        >
          {agent.description || 'No description provided.'}
        </Typography>

        {/* System prompt preview */}
        <Box
          sx={{
            mt: 1.5,
            p: 1.25,
            borderRadius: 2,
            bgcolor: 'rgba(255,255,255,0.03)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 0.25 }}>
            System prompt
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {truncate(agent.systemPrompt, 100)}
          </Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, gap: 1 }}>
        <Button
          variant="contained"
          size="small"
          startIcon={<ChatIcon />}
          onClick={() => onChat(agent)}
          sx={{ flex: 1, bgcolor: accent, '&:hover': { bgcolor: accent } }}
        >
          Chat
        </Button>
        <Tooltip title="Edit agent">
          <IconButton size="small" onClick={() => onEdit(agent._id)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
};

/** Single conversation row */
const ConversationRow = ({ turn, agentName, onOpen }) => (
  <Box
    onClick={onOpen}
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      px: 2,
      py: 1.5,
      borderRadius: 2,
      cursor: 'pointer',
      transition: 'background 0.15s',
      '&:hover': { bgcolor: 'rgba(108,99,255,0.07)' },
    }}
  >
    <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.dark', flexShrink: 0 }}>
      <ChatIcon sx={{ fontSize: 18 }} />
    </Avatar>
    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1} mb={0.25}>
        <Typography variant="caption" fontWeight={700} color="primary.light">
          {agentName}
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" noWrap>
        {truncate(turn.userPrompt, 80)}
      </Typography>
    </Box>
    <Stack alignItems="flex-end" flexShrink={0}>
      <Typography variant="caption" color="text.disabled">
        {relativeTime(turn.createdAt)}
      </Typography>
      <ArrowForwardIcon sx={{ fontSize: 14, color: 'text.disabled', mt: 0.5 }} />
    </Stack>
  </Box>
);

// â”€â”€ Page skeleton while loading â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const CardSkeleton = () => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
    <CardContent>
      <Stack direction="row" spacing={1.5} mb={1.5}>
        <Skeleton variant="circular" width={40} height={40} />
        <Box sx={{ flex: 1 }}>
          <Skeleton width="60%" height={20} />
          <Skeleton width="40%" height={16} sx={{ mt: 0.5 }} />
        </Box>
      </Stack>
      <Skeleton height={16} />
      <Skeleton height={16} width="80%" sx={{ mt: 0.5 }} />
    </CardContent>
  </Card>
);

// â”€â”€ Main Dashboard page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const Dashboard = () => {
  const navigate = useNavigate();

  const [agents,        setAgents]        = useState([]);
  const [recentTurns,   setRecentTurns]   = useState([]);
  const [agentMap,      setAgentMap]      = useState({});   // id â†’ agent
  const [loading,       setLoading]       = useState(true);
  const [convLoading,   setConvLoading]   = useState(true);
  const [error,         setError]         = useState(null);

  // Fetch agents
  useEffect(() => {
    listAgents()
      .then((data) => {
        setAgents(data);
        const map = Object.fromEntries(data.map((a) => [a._id, a]));
        setAgentMap(map);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Fetch recent conversations â€” up to 3 turns per agent, take the 5 newest overall
  useEffect(() => {
    if (!agents.length) { setConvLoading(false); return; }

    const preview = agents.slice(0, 4); // limit parallel calls
    Promise.allSettled(preview.map((a) => getHistory(a._id)))
      .then((results) => {
        const turns = results
          .flatMap((r, i) =>
            r.status === 'fulfilled'
              ? r.value.slice(0, 3).map((t) => ({ ...t, agentId: preview[i]._id }))
              : []
          )
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);
        setRecentTurns(turns);
      })
      .finally(() => setConvLoading(false));
  }, [agents]);

  const totalConversations = recentTurns.length; // dashboard preview count
  const uniqueModels = [...new Set(agents.map((a) => a.model))].length;

  return (
    <Box sx={{ pb: 6 }}>

      {/* â”€â”€ 1. HERO HEADER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <Box
        sx={{
          mb: 4,
          p: { xs: 3, sm: 4 },
          borderRadius: 4,
          background: 'linear-gradient(135deg, rgba(108,99,255,0.12) 0%, rgba(0,188,212,0.06) 100%)',
          border: '1px solid rgba(108,99,255,0.15)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background glow */}
        <Box
          sx={{
            position: 'absolute', top: -60, right: -60,
            width: 240, height: 240, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(108,99,255,0.15) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1.5} mb={1}>
              <AutoAwesomeIcon sx={{ color: 'primary.main', fontSize: 28 }} />
              <Typography variant="h4" fontWeight={800} color="text.primary"
                sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                AI Agent Studio
              </Typography>
            </Stack>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480 }}>
              Build, configure, and chat with custom AI agents powered by GPT-4o.
            </Typography>
          </Box>

          <Button
            variant="contained"
            size="large"
            startIcon={<AddIcon />}
            onClick={() => navigate('/agents/new')}
            sx={{ flexShrink: 0, px: 3 }}
          >
            Create Agent
          </Button>
        </Stack>

        {/* Stat chips */}
        <Stack direction="row" spacing={1.5} mt={3} flexWrap="wrap" useFlexGap>
          {[
            { label: `${loading ? 'â€”' : agents.length} Agents`,        color: '#6C63FF' },
            { label: `${uniqueModels || 'â€”'} Models`,                   color: '#00BCD4' },
            { label: `${convLoading ? 'â€”' : recentTurns.length} Recent Turns`, color: '#FF9800' },
          ].map(({ label, color }) => (
            <Chip
              key={label}
              label={label}
              size="small"
              sx={{
                bgcolor: `${color}18`,
                color,
                border: `1px solid ${color}40`,
                fontWeight: 600,
                fontSize: '0.75rem',
              }}
            />
          ))}
        </Stack>
      </Box>

      {/* â”€â”€ 2. STATS ROW â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={5}>
        <StatCard
          label="Total Agents"
          value={loading ? 'â€”' : agents.length}
          icon={<SmartToyIcon />}
          accent="#6C63FF"
        />
        <StatCard
          label="AI Models"
          value={loading ? 'â€”' : uniqueModels}
          icon={<PsychologyIcon />}
          accent="#00BCD4"
        />
        <StatCard
          label="Recent Turns"
          value={convLoading ? 'â€”' : recentTurns.length}
          icon={<BarChartIcon />}
          accent="#FF9800"
        />
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* â”€â”€ 3. AGENT CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Box>
          <Typography variant="overline" color="text.secondary" letterSpacing={1.5}>
            My Agents
          </Typography>
          <Typography variant="h6" fontWeight={700} color="text.primary" lineHeight={1.2}>
            {loading ? <Skeleton width={120} /> : `${agents.length} configured`}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          {agents.length > 0 && (
            <Button
              variant="outlined"
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate('/agents')}
            >
              View all
            </Button>
          )}
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => navigate('/agents/new')}
          >
            New Agent
          </Button>
        </Stack>
      </Stack>

      {/* Agent grid */}
      {loading ? (
        <Grid container spacing={2.5}>
          {[1, 2, 3].map((n) => (
            <Grid item xs={12} sm={6} md={4} key={n}>
              <CardSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : agents.length === 0 ? (
        <Card
          elevation={0}
          sx={{
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 3,
            textAlign: 'center',
            py: 7,
          }}
        >
          <SmartToyIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
          <Typography variant="h6" color="text.secondary" fontWeight={600}>
            No agents yet
          </Typography>
          <Typography variant="body2" color="text.disabled" mb={3}>
            Create your first AI agent to get started.
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/agents/new')}>
            Create First Agent
          </Button>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {agents.slice(0, 6).map((agent) => (
            <Grid item xs={12} sm={6} md={4} key={agent._id}>
              <AgentCard
                agent={agent}
                onChat={(a) => navigate('/chat', { state: { agentId: a._id } })}
                onEdit={(id) => navigate(`/agents/${id}/edit`)}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* â”€â”€ 4. RECENT CONVERSATIONS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <Box mt={5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Box>
            <Typography variant="overline" color="text.secondary" letterSpacing={1.5}>
              Recent Conversations
            </Typography>
            <Typography variant="h6" fontWeight={700} color="text.primary" lineHeight={1.2}>
              Latest activity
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

        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
          {convLoading && <LinearProgress sx={{ height: 2 }} />}

          {!convLoading && recentTurns.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <AccessTimeIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.disabled">
                No conversations yet â€” start chatting with an agent.
              </Typography>
            </Box>
          ) : (
            recentTurns.map((turn, idx) => (
              <React.Fragment key={turn._id ?? idx}>
                <ConversationRow
                  turn={turn}
                  agentName={agentMap[turn.agentId]?.name ?? 'Agent'}
                  onOpen={() => navigate('/chat')}
                />
                {idx < recentTurns.length - 1 && <Divider sx={{ mx: 2 }} />}
              </React.Fragment>
            ))
          )}
        </Card>
      </Box>
    </Box>
  );
};

export default Dashboard;
