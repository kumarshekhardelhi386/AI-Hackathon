/**
 * server.js
 *
 * Application entry point.
 *
 * Boot order:
 *   1. Load .env variables
 *   2. Validate required env vars (OPENAI_API_KEY)
 *   3. Build Express app with security & parsing middleware
 *   4. Register API routes
 *   5. Attach global error handler
 *   6. Initialise in-memory store (no-op — always ready)
 *   7. Start HTTP server
 *
 * Storage: in-memory mock (data/mockDb.js) — no MongoDB required.
 * To restore MongoDB: update src/config/database.js and the repository
 * layer. Nothing else in this file needs to change.
 */

'use strict';

require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const { env, validate } = require('./src/config/env');
const { connectDatabase } = require('./src/config/database');
const routes = require('./src/interfaces/routes');
const errorHandler = require('./src/interfaces/middleware/errorHandler');

// ── Validate environment ─────────────────────────────────────────────────────
validate();

// ── Create app ───────────────────────────────────────────────────────────────
const app = express();

// Security headers (OWASP hardening)
app.use(helmet());

// CORS — only allow the configured frontend origin
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsing — limit payload size to guard against large-body attacks
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// HTTP request logging
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ── API routes ───────────────────────────────────────────────────────────────
app.use('/api/v1', routes);

// ── Global error handler (must be last middleware) ───────────────────────────
app.use(errorHandler);

// ── Start ────────────────────────────────────────────────────────────────────
const start = async () => {
  await connectDatabase();
  app.listen(env.PORT, () => {
    console.log(
      `[Server] Running on http://localhost:${env.PORT}  [${env.NODE_ENV}]`
    );
  });
};

start();
