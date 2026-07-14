/**
 * src/components/layout/Sidebar.jsx
 *
 * Navigation drawer â€” GitHub Copilot / ChatGPT-style.
 *
 * Desktop (md+): permanent fixed drawer.
 * Mobile (xs-sm): temporary slide-in drawer.
 *
 * Active state: background fill + icon/text colour change â€” no left border.
 */

import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Stack, Avatar, Tooltip,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SmartToyIcon    from '@mui/icons-material/SmartToy';
import ChatIcon        from '@mui/icons-material/Chat';
import DashboardIcon   from '@mui/icons-material/Dashboard';
import HistoryIcon     from '@mui/icons-material/History';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon fontSize="small" /> },
  { label: 'My Agents', path: '/agents',    icon: <SmartToyIcon  fontSize="small" /> },
  { label: 'Chat',      path: '/chat',      icon: <ChatIcon      fontSize="small" /> },
  { label: 'History',   path: '/history',   icon: <HistoryIcon   fontSize="small" /> },
];

const SidebarContent = () => {
  const { pathname } = useLocation();

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* â”€â”€ Logo â”€â”€ */}
      <Box
        sx={{
          px: 5, py: 5,
          display: 'flex',
          alignItems: 'center',
          gap: 3,
        }}
      >
        <Box
          sx={{
            width: 32, height: 32, borderRadius: '9px', flexShrink: 0,
            background: 'linear-gradient(135deg, #7C6DFA 0%, #5A4FCC 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 12px rgba(124,109,250,0.4)',
          }}
        >
          <AutoAwesomeIcon sx={{ color: '#fff', fontSize: 17 }} />
        </Box>
        <Typography variant="subtitle2" fontWeight={700} color="text.primary" noWrap>
          AI Agent Studio
        </Typography>
      </Box>

      <Divider />

      {/* â”€â”€ Nav â”€â”€ */}
      <List
        sx={{
          px: 3, py: 3,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
        }}
        disablePadding
      >
        {NAV_ITEMS.map(({ label, path, icon }) => {
          const active = pathname === path || pathname.startsWith(path + '/');
          return (
            <Tooltip key={path} title="" placement="right">
              <ListItemButton
                component={NavLink}
                to={path}
                selected={active}
                sx={{
                  borderRadius: 2,
                  px: 3, py: 2.5,
                  gap: 3,
                  color: active ? 'text.primary' : 'text.secondary',
                  '&.Mui-selected': {
                    bgcolor: 'action.selected',
                    color: 'primary.light',
                    '& .MuiListItemIcon-root': { color: 'primary.light' },
                    '&:hover': { bgcolor: 'rgba(124,109,250,0.18)' },
                  },
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.06)',
                    color: 'text.primary',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 'unset',
                    color: active ? 'primary.light' : 'text.secondary',
                    transition: 'color 0.15s',
                  }}
                >
                  {icon}
                </ListItemIcon>
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{
                    variant: 'body2',
                    fontWeight: active ? 600 : 400,
                  }}
                />
              </ListItemButton>
            </Tooltip>
          );
        })}
      </List>

      <Divider />

      {/* â”€â”€ Footer â”€â”€ */}
      <Box sx={{ px: 5, py: 4 }}>
        <Typography variant="caption" color="text.disabled">
          AI Agent Studio Â· v1.0
        </Typography>
      </Box>
    </Box>
  );
};

const Sidebar = ({ width, mobileOpen, onMobileClose }) => (
  <>
    {/* Mobile */}
    <Drawer
      variant="temporary"
      open={mobileOpen}
      onClose={onMobileClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        display: { xs: 'block', md: 'none' },
        '& .MuiDrawer-paper': { width, boxSizing: 'border-box' },
      }}
    >
      <SidebarContent />
    </Drawer>

    {/* Desktop */}
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: 'none', md: 'block' },
        '& .MuiDrawer-paper': {
          width, boxSizing: 'border-box',
          position: 'fixed', height: '100vh',
        },
      }}
      open
    >
      <SidebarContent />
    </Drawer>
  </>
);

export default Sidebar;
