/**
 * src/components/layout/Header.jsx
 *
 * Sticky frosted-glass app bar â€” GitHub Copilot style.
 * Shows the current page title (derived from route) and right-side actions.
 */

import React from 'react';
import { useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, IconButton, Box, Avatar,
  Tooltip, Typography, Stack, Chip,
} from '@mui/material';
import MenuIcon             from '@mui/icons-material/Menu';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import AutoAwesomeIcon      from '@mui/icons-material/AutoAwesome';

const PAGE_TITLES = {
  '/dashboard':  'Dashboard',
  '/agents/new': 'New Agent',
  '/agents':     'My Agents',
  '/chat':       'Chat',
  '/history':    'History',
};

const usePageTitle = () => {
  const { pathname } = useLocation();
  const match = Object.keys(PAGE_TITLES)
    .sort((a, b) => b.length - a.length)
    .find((prefix) => pathname.startsWith(prefix));
  return match ? PAGE_TITLES[match] : 'AI Agent Studio';
};

const Header = ({ onMenuClick }) => {
  const pageTitle = usePageTitle();

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar
        sx={{
          gap: 2,
          minHeight: { xs: 56, sm: 60 },
          px: { xs: 3, sm: 5 },
        }}
      >
        {/* Mobile hamburger */}
        <IconButton
          onClick={onMenuClick}
          aria-label="open navigation"
          size="small"
          sx={{ display: { md: 'none' }, color: 'text.secondary', mr: 1 }}
        >
          <MenuIcon fontSize="small" />
        </IconButton>

        {/* Page title */}
        <Typography
          variant="subtitle2"
          fontWeight={600}
          color="text.primary"
          sx={{ display: { xs: 'none', sm: 'block' }, letterSpacing: '-0.01em' }}
        >
          {pageTitle}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        {/* Right actions */}
        <Stack direction="row" alignItems="center" spacing={2}>
          {/* OpenAI status */}
          <Tooltip title="Connected to OpenAI API">
            <Chip
              icon={
                <FiberManualRecordIcon
                  sx={{ fontSize: '8px !important', color: '#34D399 !important' }}
                />
              }
              label="OpenAI"
              size="small"
              variant="outlined"
              sx={{
                height: 24,
                fontSize: '0.72rem',
                fontWeight: 500,
                borderColor: 'rgba(52,211,153,0.3)',
                color: '#34D399',
                cursor: 'default',
                '& .MuiChip-label': { px: 1 },
              }}
            />
          </Tooltip>

          {/* User avatar */}
          <Avatar
            sx={{
              width: 30,
              height: 30,
              background: 'linear-gradient(135deg, #7C6DFA 0%, #5A4FCC 100%)',
              fontSize: '0.7rem',
              fontWeight: 700,
              boxShadow: '0 2px 8px rgba(124,109,250,0.4)',
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 14 }} />
          </Avatar>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
