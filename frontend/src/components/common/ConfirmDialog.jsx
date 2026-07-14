/**
 * src/components/common/ConfirmDialog.jsx
 *
 * Generic confirmation dialog used before destructive actions (delete agent,
 * delete conversation).  Keeps "are you sure?" UI out of feature components.
 *
 * Props:
 *   open       {boolean}   — controlled open state
 *   title      {string}    — dialog heading
 *   message    {string}    — body text
 *   onConfirm  {function}  — called when the user confirms
 *   onCancel   {function}  — called when the user cancels or closes
 *   loading    {boolean}   — disables buttons during async operations
 */

import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogContentText,
  DialogActions, Button, CircularProgress,
} from '@mui/material';

const ConfirmDialog = ({
  open,
  title = 'Are you sure?',
  message,
  onConfirm,
  onCancel,
  loading = false,
}) => (
  <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent>
      <DialogContentText>{message}</DialogContentText>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button
        onClick={onConfirm}
        color="error"
        variant="contained"
        disabled={loading}
        startIcon={loading ? <CircularProgress size={14} color="inherit" /> : null}
      >
        {loading ? 'Deleting…' : 'Delete'}
      </Button>
    </DialogActions>
  </Dialog>
);

export default ConfirmDialog;
