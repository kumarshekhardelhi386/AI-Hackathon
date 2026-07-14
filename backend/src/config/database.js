/**
 * src/config/database.js
 *
 * Storage adapter selector — reads USE_MOCK_DB from environment.
 *
 * USE_MOCK_DB=true  (default)
 *   → In-memory store (data/mockDb.js).  No external dependency.
 *     Data lives for the lifetime of the Node process.
 *
 * USE_MOCK_DB=false
 *   → MongoDB via Mongoose.  Requires MONGODB_URI in .env and the
 *     mongoose package installed (`npm install mongoose`).
 *
 * Both paths expose an identical async connectDatabase() signature so
 * server.js never needs to change regardless of which mode is active.
 */

'use strict';

const { env } = require('./env');

// ── In-memory implementation ──────────────────────────────────────────────────
const connectMock = async () => {
  const { stats } = require('../../data/mockDb');
  const { agents, conversations } = stats();
  console.log(
    `[Database] In-memory store ready  ` +
    `(agents: ${agents}, conversations: ${conversations})`
  );
};

// ── MongoDB implementation ────────────────────────────────────────────────────
const connectMongo = async () => {
  let mongoose;
  try {
    mongoose = require('mongoose');
  } catch {
    throw new Error(
      '[Database] USE_MOCK_DB=false but mongoose is not installed.\n' +
      '  Run: npm install mongoose'
    );
  }

  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('[Database] MongoDB connected successfully');
  } catch (err) {
    console.error('[Database] Connection failed:', err.message);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () =>
    console.warn('[Database] MongoDB disconnected')
  );
  mongoose.connection.on('error', (err) =>
    console.error('[Database] Mongoose error:', err.message)
  );
};

// ── Export selected implementation ────────────────────────────────────────────
const connectDatabase = env.USE_MOCK_DB ? connectMock : connectMongo;

module.exports = { connectDatabase };
