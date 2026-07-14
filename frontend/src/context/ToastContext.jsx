/**
 * src/context/ToastContext.jsx
 *
 * Global toast / snackbar notification system.
 *
 * Provides a useToast() hook that any component can call to show a
 * non-blocking status message without prop-drilling a Snackbar component
 * into every page.
 *
 * API:
 *   const toast = useToast();
 *   toast.success('Agent created!');
 *   toast.error('Something went wrong.');
 *   toast.info('Running in demo mode.');
 *   toast.warning('Unsaved changes will be lost.');
 *
 * Features:
 *   • Auto-dismisses after 3.5 s (configurable per call via duration option)
 *   • Stacks up to one message at a time — new call replaces the current one
 *   • Positioned bottom-center (visible above mobile navigation)
 *   • Severity-coloured icon and background using the MUI Alert component
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from 'react';
import {
  Snackbar,
  Alert,
  Typography,
  Slide,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon       from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon       from '@mui/icons-material/InfoOutlined';
import WarningAmberIcon       from '@mui/icons-material/WarningAmber';

// ── Context ───────────────────────────────────────────────────────────────────
const ToastContext = createContext(null);

// ── Slide transition ──────────────────────────────────────────────────────────
const SlideUp = (props) => <Slide {...props} direction="up" />;

// ── Icon map ──────────────────────────────────────────────────────────────────
const ICONS = {
  success: <CheckCircleOutlineIcon fontSize="small" />,
  error:   <ErrorOutlineIcon       fontSize="small" />,
  info:    <InfoOutlinedIcon        fontSize="small" />,
  warning: <WarningAmberIcon        fontSize="small" />,
};

// ── Provider ──────────────────────────────────────────────────────────────────
export const ToastProvider = ({ children }) => {
  const [toast, setToast]   = useState(null);   // { message, severity, key }
  const [open,  setOpen]    = useState(false);
  const timerRef            = useRef(null);

  const show = useCallback((message, severity = 'info', duration = 3500) => {
    // Clear any pending auto-close timer
    if (timerRef.current) clearTimeout(timerRef.current);

    setToast({ message, severity, key: Date.now() });
    setOpen(true);

    timerRef.current = setTimeout(() => setOpen(false), duration);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const api = {
    success: (msg, duration)  => show(msg, 'success', duration),
    error:   (msg, duration)  => show(msg, 'error',   duration ?? 5000),
    info:    (msg, duration)  => show(msg, 'info',    duration),
    warning: (msg, duration)  => show(msg, 'warning', duration),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}

      <Snackbar
        key={toast?.key}
        open={open}
        onClose={close}
        TransitionComponent={SlideUp}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ mb: { xs: 1, sm: 2 } }}
      >
        <Alert
          onClose={close}
          severity={toast?.severity ?? 'info'}
          icon={ICONS[toast?.severity ?? 'info']}
          variant="filled"
          sx={{
            minWidth: 280,
            maxWidth: 480,
            borderRadius: 2.5,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            fontWeight: 500,
            fontSize: '0.875rem',
            alignItems: 'center',
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            {toast?.message}
          </Typography>
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
};

// ── Hook ──────────────────────────────────────────────────────────────────────
/**
 * Returns the toast API object.
 * Must be called inside a component wrapped by <ToastProvider>.
 */
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
};

export default ToastContext;
