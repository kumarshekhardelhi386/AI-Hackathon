/**
 * src/main.jsx
 *
 * React application entry point.
 * Wraps the app in:
 *   BrowserRouter  — client-side routing
 *   ThemeProvider  — MUI dark theme
 *   CssBaseline    — normalises browser default styles
 *   ToastProvider  — global snackbar notification system
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import App from './App';
import theme from './theme';
import { ToastProvider } from './context/ToastContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ToastProvider>
          <App />
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
