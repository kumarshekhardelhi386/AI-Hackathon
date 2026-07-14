/**
 * src/App.jsx
 *
 * Root React component.
 * Owns the route tree — all pages are lazy-loaded to keep the initial
 * bundle small.  MainLayout wraps every route so the shell (sidebar +
 * header) is always rendered.
 *
 * Feature routes are added here as they are implemented:
 *   <Route path="agents" element={<AgentsPage />} />
 *   <Route path="agents/new" element={<CreateAgentPage />} />
 *   <Route path="chat" element={<ChatPage />} />
 */

import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Dashboard        = lazy(() => import('@/pages/Dashboard'));
const AgentsPage       = lazy(() => import('@/pages/AgentsPage'));
const CreateAgentPage  = lazy(() => import('@/pages/CreateAgentPage'));
const EditAgentPage    = lazy(() => import('@/pages/EditAgentPage'));
const ChatPage         = lazy(() => import('@/pages/ChatPage'));
const NotFound         = lazy(() => import('@/pages/NotFound'));
const HistoryPage      = lazy(() => import('@/pages/HistoryPage'));

const App = () => (
  <Suspense fallback={<LoadingSpinner fullScreen message="Loading..." />}>
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* Default redirect */}
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* Core pages */}
        <Route path="dashboard"       element={<Dashboard />} />
        <Route path="agents"          element={<AgentsPage />} />
        <Route path="agents/new"      element={<CreateAgentPage />} />
        <Route path="agents/:id/edit" element={<EditAgentPage />} />
        <Route path="chat"            element={<ChatPage />} />
        <Route path="history"         element={<HistoryPage />} />

        {/* 404 fallback */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </Suspense>
);

export default App;
