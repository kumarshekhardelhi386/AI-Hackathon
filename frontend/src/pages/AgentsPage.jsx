/**
 * src/pages/AgentsPage.jsx
 *
 * Lists all agents in a responsive card grid.
 * Handles delete with a confirmation dialog and success/error toasts.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Grid, Alert,
  Card, CardContent, Skeleton, Stack,
} from '@mui/material';
import AddIcon      from '@mui/icons-material/Add';
import SmartToyIcon from '@mui/icons-material/SmartToy';

import useAgents        from '@/hooks/useAgents';
import AgentCard        from '@/components/agents/AgentCard';
import ConfirmDialog    from '@/components/common/ConfirmDialog';
import EmptyState       from '@/components/common/EmptyState';
import { useToast }     from '@/context/ToastContext';
import { deleteAgent }  from '@/services/agentService';

// Skeleton placeholder card shown while agents load
const AgentCardSkeleton = () => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
    <CardContent>
      <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
        <Skeleton variant="circular" width={44} height={44} />
        <Box sx={{ flex: 1 }}>
          <Skeleton width="55%" height={20} />
          <Skeleton width="35%" height={16} sx={{ mt: 0.5 }} />
        </Box>
      </Stack>
      <Skeleton height={14} />
      <Skeleton height={14} width="80%" sx={{ mt: 0.5 }} />
      <Skeleton height={50} sx={{ mt: 1.5, borderRadius: 2 }} />
    </CardContent>
    <Box sx={{ px: 2, pb: 2 }}>
      <Skeleton height={36} sx={{ borderRadius: 2 }} />
    </Box>
  </Card>
);

const AgentsPage = () => {
  const navigate = useNavigate();
  const toast    = useToast();
  const { agents, loading, error, refetch } = useAgents();

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteConfirm = async () => {
    const name = toDelete?.name;
    setDeleting(true);
    try {
      await deleteAgent(toDelete._id);
      setToDelete(null);
      refetch();
      toast.success(`"${name}" deleted successfully`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete agent');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>My Agents</Typography>
          {!loading && (
            <Typography variant="body2" color="text.secondary" mt={0.25}>
              {agents.length === 0
                ? 'No agents yet'
                : `${agents.length} agent${agents.length !== 1 ? 's' : ''} configured`}
            </Typography>
          )}
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/agents/new')}
        >
          New Agent
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => {}}>{error}</Alert>}

      {/* Skeleton loading grid */}
      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Grid item xs={12} sm={6} md={4} key={n}>
              <AgentCardSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : agents.length === 0 ? (
        <EmptyState
          icon={<SmartToyIcon sx={{ fontSize: 48 }} />}
          title="No agents yet"
          description="Create your first agent to get started."
          action={
            <Button variant="contained" onClick={() => navigate('/agents/new')}>
              Create Agent
            </Button>
          }
        />
      ) : (
        <Grid container spacing={3}>
          {agents.map((agent) => (
            <Grid item xs={12} sm={6} md={4} key={agent._id}>
              <AgentCard
                agent={agent}
                onChat={(a) => navigate('/chat', { state: { agentId: a._id } })}
                onEdit={(id) => navigate(`/agents/${id}/edit`)}
                onDelete={setToDelete}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete agent?"
        message={`"${toDelete?.name}" and all its conversations will be permanently deleted.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </Box>
  );
};

export default AgentsPage;
