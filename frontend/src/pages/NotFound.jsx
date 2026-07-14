/**
 * src/pages/NotFound.jsx
 *
 * 404 fallback — rendered for any unmatched route.
 */

import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import HomeIcon           from '@mui/icons-material/Home';
import AutoAwesomeIcon   from '@mui/icons-material/AutoAwesome';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh',
        textAlign: 'center',
        gap: 0,
        px: 3,
      }}
    >
      {/* Decorative number */}
      <Typography
        sx={{
          fontSize: { xs: '6rem', sm: '9rem' },
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: '-0.05em',
          background: 'linear-gradient(135deg, rgba(124,109,250,0.4) 0%, rgba(124,109,250,0.08) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          mb: 2,
          userSelect: 'none',
        }}
      >
        404
      </Typography>

      <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
        <AutoAwesomeIcon sx={{ color: 'primary.main', fontSize: 20 }} />
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Page not found
        </Typography>
      </Stack>

      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 380, mb: 4, lineHeight: 1.7 }}>
        The page you’re looking for doesn’t exist or has been moved.
        Head back to the dashboard to continue.
      </Typography>

      <Button
        variant="contained"
        size="large"
        startIcon={<HomeIcon />}
        onClick={() => navigate('/dashboard')}
        sx={{ px: 4 }}
      >
        Back to Dashboard
      </Button>
    </Box>
  );
};

export default NotFound;
