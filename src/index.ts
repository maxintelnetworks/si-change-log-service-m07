// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// SCOPE: Centralized change tracking and audit log for all entity changes across the platform
// VERSION: v1.0
// BUILD_SOURCE: Claude Execution Build
// ===============================

import express from 'express';
import dotenv from 'dotenv';
import changesRoutes from './routes/changes.routes';
import projectsRoutes from './routes/projects.routes';
import entitiesRoutes from './routes/entities.routes';
import actionsRoutes from './routes/actions.routes';
import pool from './config/database';

dotenv.config();

const START_TIME = Date.now();

const app = express();
const PORT = process.env.PORT || 3007;

app.use(express.json());

app.get('/health', async (req, res) => {
  const uptimeSeconds = Math.floor((Date.now() - START_TIME) / 1000);
  let dbStatus = 'unknown';
  try {
    const result = await pool.query('SELECT 1');
    dbStatus = result.rows ? 'connected' : 'disconnected';
  } catch (error) {
    dbStatus = 'error';
  }
  res.json({
    status: 'ok',
    module: 'CHANGE_LOG_SERVICE',
    ledger_id: 'PL-M07-CHANGES',
    phase: 'v1.0',
    version: '1.0.0',
    qc_status: 'corrected',
    db_engine: 'postgresql',
    db_status: dbStatus,
    uptime: uptimeSeconds,
    timestamp: new Date().toISOString(),
  });
});

app.use('/changes', changesRoutes);
app.use('/projects', projectsRoutes);
app.use('/entities', entitiesRoutes);
app.use('/actions', actionsRoutes);

const server = app.listen(PORT, () => {
  console.log(`✅ si-change-log-service running on port ${PORT}`);
  console.log(`   - Record changes: POST /changes`);
  console.log(`   - Query changes: GET /changes, GET /projects/:id/changes`);
});

function shutdown(signal: string): void {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(() => {
    pool.end(() => {
      console.log('HTTP server and DB pool closed.');
      process.exit(0);
    });
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
