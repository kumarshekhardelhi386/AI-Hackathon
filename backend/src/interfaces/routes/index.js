/**
 * src/interfaces/routes/index.js
 *
 * Root API router — aggregates all versioned feature routes.
 * Feature-specific routers are mounted here as they are developed.
 *
 * Example (added in Feature 1):
 *   const agentRoutes = require('./agentRoutes');
 *   router.use('/agents', agentRoutes);
 */

'use strict';

const { Router } = require('express');

const agentRoutes = require('./agentRoutes');
const chatRoutes = require('./chatRoutes');

const router = Router();

// ── Health check ─────────────────────────────────────────────────────────────
// Exposes server status and storage mode so the React frontend can
// display the Demo Mode banner when USE_MOCK_DB=true without needing
// a separate frontend environment variable.
router.get('/health', (req, res) => {
  const { env } = require('../../config/env');
  res.status(200).json({
    success: true,
    data: {
      status:  'ok',
      mockDb:  env.USE_MOCK_DB,     // true → in-memory  |  false → MongoDB
      version: process.env.npm_package_version || '1.0.0',
      uptime:  Math.floor(process.uptime()),
    },
  });
});

// ── Feature routes ────────────────────────────────────────────────────────────
router.use('/agents', agentRoutes);   // POST /agents  |  GET /agents
router.use('/', chatRoutes);           // POST /chat    |  GET /history/:agentId

module.exports = router;
