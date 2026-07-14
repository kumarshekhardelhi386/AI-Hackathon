/**
 * src/components/common/EmptyState.jsx
 *
 * Generic empty-state placeholder used throughout the app when a list or
 * dataset has no items yet.
 *
 * Props:
 *   icon        {ReactNode}  — MUI icon element
 *   title       {string}     — primary message
 *   description {string}     — secondary hint text (optional)
 *   action      {ReactNode}  — pre-built CTA element, e.g. <Button>Create</Button>
 */

import React from 'react';
import { Box, Typography } from '@mui/material';

const EmptyState = ({ icon, title, description, action }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      py: 12,
      gap: 2,
    }}
  >
    {icon && (
      <Box sx={{ color: 'text.disabled', fontSize: 72, lineHeight: 1 }}>
        {icon}
      </Box>
    )}

    <Typography variant="h6" fontWeight={600} color="text.primary">
      {title}
    </Typography>

    {description && (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ maxWidth: 380, lineHeight: 1.7 }}
      >
        {description}
      </Typography>
    )}

    {action && <Box sx={{ mt: 1 }}>{action}</Box>}
  </Box>
);

export default EmptyState;
