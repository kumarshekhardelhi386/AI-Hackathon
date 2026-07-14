/**
 * src/components/layout/MainLayout.jsx
 *
 * Root shell that wraps every authenticated page.
 * Composes: Sidebar (fixed left) + Header (sticky top) + <Outlet /> (page body).
 *
 * The sidebar width is defined here and passed down so Sidebar and the
 * main content area stay perfectly in sync.
 */

import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import Header     from './Header';
import Sidebar    from './Sidebar';
import DemoBanner from '@/components/common/DemoBanner';

const SIDEBAR_WIDTH = 260;

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Fixed side navigation */}
      <Sidebar
        width={SIDEBAR_WIDTH}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Scrollable content area — offset by sidebar width on desktop */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          ml: { xs: 0, md: `${SIDEBAR_WIDTH}px` },
          minWidth: 0, // prevent flex blowout
        }}
      >
        <DemoBanner />
        <Header onMenuClick={() => setMobileOpen(true)} />

        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, overflow: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
