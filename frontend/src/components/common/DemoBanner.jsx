/**
 * src/components/common/DemoBanner.jsx
 *
 * Sticky top banner shown when the backend is running with the in-memory
 * mock database (USE_MOCK_DB=true).
 *
 * The banner is driven by the /api/v1/health endpoint response — there is
 * no frontend environment variable to keep in sync.
 *
 * Behaviour:
 *   • Fetches /health once on first render (lightweight, cached by the hook).
 *   • Renders nothing until the response arrives or on error (fail-silent).
 *   • Slides in with a smooth Collapse animation.
 *   • Dismissible — user can close it for the current session.
 *   • Automatically absent when USE_MOCK_DB=false (server returns mockDb:false).
 *
 * Props: none (self-contained).
 */

import React, { useState, useEffect } from 'react';
import { Alert, Collapse, IconButton, Typography, Stack } from '@mui/material';
import StorageIcon     from '@mui/icons-material/Storage';
import CloseIcon       from '@mui/icons-material/Close';
import apiClient       from '@/config/api';

const DemoBanner = () => {
  const [isMockDb,  setIsMockDb]  = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Fetch health once on mount — no polling, no loading state needed.
  useEffect(() => {
    apiClient
      .get('/health')
      .then((data) => {
        // data is unwrapped by the Axios response interceptor: data.data → data
        setIsMockDb(data?.mockDb === true);
      })
      .catch(() => {
        // Health check failed — silently suppress; never break the UI.
      });
  }, []);

  // Visible only when: mockDb is true AND the user hasn't dismissed it.
  const visible = isMockDb && !dismissed;

  return (
    <Collapse in={visible} unmountOnExit>
      <Alert
        severity="info"
        icon={<StorageIcon sx={{ fontSize: 18 }} />}
        action={
          <IconButton
            size="small"
            aria-label="dismiss demo banner"
            onClick={() => setDismissed(true)}
            sx={{ color: 'inherit', opacity: 0.7, '&:hover': { opacity: 1 } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
        sx={{
          borderRadius: 0,                          // full-width flush banner
          borderBottom: '1px solid',
          borderColor: 'rgba(96,165,250,0.25)',
          bgcolor: 'rgba(96,165,250,0.08)',
          px: { xs: 2, sm: 3 },
          py: 0.75,
          '& .MuiAlert-icon': { alignItems: 'center' },
          '& .MuiAlert-message': { width: '100%' },
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
          spacing={0.5}
        >
          <Typography variant="body2" fontWeight={600} color="info.main">
            Running in Demo Mode&nbsp;
            <Typography
              component="span"
              variant="body2"
              fontWeight={400}
              color="text.secondary"
            >
              (Mock Database) — data resets on server restart
            </Typography>
          </Typography>

          <Typography variant="caption" color="text.disabled" sx={{ whiteSpace: 'nowrap' }}>
            Set&nbsp;
            <Typography
              component="code"
              variant="caption"
              sx={{
                bgcolor: 'rgba(255,255,255,0.06)',
                px: 0.75, py: 0.25,
                borderRadius: 1,
                fontFamily: 'monospace',
                color: 'text.secondary',
              }}
            >
              USE_MOCK_DB=false
            </Typography>
            &nbsp;to switch to MongoDB
          </Typography>
        </Stack>
      </Alert>
    </Collapse>
  );
};

export default DemoBanner;
