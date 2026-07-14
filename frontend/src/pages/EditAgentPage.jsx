/**
 * src/pages/EditAgentPage.jsx
 *
 * Page wrapper for editing an existing agent.
 * Fetches the agent by :id from the URL, pre-populates AgentForm,
 * then updates on submit with a success toast.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, Alert, IconButton, LinearProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import AgentForm        from '@/components/agents/AgentForm';
import LoadingSpinner   from '@/components/common/LoadingSpinner';
import { useToast }     from '@/context/ToastContext';
import { getAgent, updateAgent } from '@/services/agentService';

const EditAgentPage = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const toast     = useToast();

  const [agent,      setAgent]      = useState(null);
  const [fetchError, setFetchError] = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [saveError,  setSaveError]  = useState(null);

  useEffect(() => {
    getAgent(id)
      .then(setAgent)
      .catch((err) => setFetchError(err.message));
  }, [id]);

  const handleSubmit = async (data) => {
    setSaving(true);
    setSaveError(null);
    try {
      await updateAgent(id, data);
      toast.success('Agent updated successfully');
      navigate('/agents');
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!agent && !fetchError) return <LoadingSpinner message="Loading agent..." />;

  return (
    <Box sx={{ maxWidth: 640 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/agents')} size="small">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>Edit Agent</Typography>
      </Box>

      {fetchError && <Alert severity="error">{fetchError}</Alert>}
      {saveError  && <Alert severity="error" sx={{ mb: 3 }}>{saveError}</Alert>}

      {agent && (
        <AgentForm initialValues={agent} onSubmit={handleSubmit} loading={saving} />
      )}
    </Box>
  );
};

export default EditAgentPage;
