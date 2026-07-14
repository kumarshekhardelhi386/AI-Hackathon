/**
 * src/components/common/LoadingSpinner.jsx
 *
 * Reusable loading indicator.
 *
 * Props:
 *   fullScreen {boolean} — covers the entire viewport (e.g. lazy-load fallback)
 *   message    {string}  — optional label shown beneath the spinner
 */

import React from 'react';
import { Box, CircularProgress, Typography, Stack } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const LoadingSpinner = ({ fullScreen = false, message = 'Loading...' }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2.5,
      ...(fullScreen
        ? { position: 'fixed', inset: 0, bgcolor: 'background.default', zIndex: 9999 }
        : { py: 12 }),
    }}
  >
    {/* Layered spinner: outer ring + inner logo */}
    <Box sx={{ position: 'relative', width: 56, height: 56 }}>
      <CircularProgress
        size={56}
        thickness={2.5}
        sx={{
          position: 'absolute',
          color: 'primary.main',
          opacity: 0.25,
        }}
        variant="determinate"
        value={100}
      />
      <CircularProgress
        size={56}
        thickness={2.5}
        sx={{ position: 'absolute', color: 'primary.main' }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AutoAwesomeIcon sx={{ fontSize: 20, color: 'primary.main', opacity: 0.8 }} />
      </Box>
    </Box>

    <Stack alignItems="center" spacing={0.5}>
      {message && (
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {message}
        </Typography>
      )}
    </Stack>
  </Box>
);

export default LoadingSpinner;
