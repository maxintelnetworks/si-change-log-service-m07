// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

import pool from '../config/database';
import { Change, RecordChangeRequest, GetChangesOptions, ChangesResponse } from '../types';

export class ChangeLogService {
  async recordChange(workspaceId: string, userId: string | null, userEmail: string | null, request: RecordChangeRequest): Promise<Change> {
    const result = await pool.query(
      `INSERT INTO changes (workspace_id, project_id, entity_type, entity_id, change_type, change_data, user_id, user_email, timestamp)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING id, workspace_id, project_id, entity_type, entity_id, change_type, change_data, user_id, user_email, timestamp, created_at`,
      [workspaceId, request.projectId || null, request.entityType, request.entityId || null, request.changeType, request.changeData ? JSON.stringify(request.changeData) : null, userId, userEmail]
    );
    return result.rows[0];
  }

  async getProjectChanges(projectId: string, workspaceId: string, options: GetChangesOptions = {}): Promise<ChangesResponse> {
    const limit = options.limit || 100;
    const offset = options.offset || 0;
    let query = `SELECT id, workspace_id, project_id, entity_type, entity_id, change_type, change_data, user_id, user_email, timestamp, created_at FROM changes WHERE project_id = $1 AND workspace_id = $2`;
    const params: any[] = [projectId, workspaceId];
    let idx = 3;
    if (options.since) { query += ` AND timestamp >= $${idx}`; params.push(options.since); idx++; }
    if (options.until) { query += ` AND timestamp <= $${idx}`; params.push(options.until); idx++; }
    if (options.entityType) { query += ` AND entity_type = $${idx}`; params.push(options.entityType); idx++; }
    if (options.changeType) { query += ` AND change_type = $${idx}`; params.push(options.changeType); idx++; }
    const countResult = await pool.query(`SELECT COUNT(*) as total FROM (${query}) as filtered`, params);
    const total = parseInt(countResult.rows[0].total);
    query += ` ORDER BY timestamp DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);
    const result = await pool.query(query, params);
    return { changes: result.rows, total, limit, offset };
  }

  async getEntityChanges(entityType: string, entityId: string, workspaceId: string, options: GetChangesOptions = {}): Promise<ChangesResponse> {
    const limit = options.limit || 100;
    const offset = options.offset || 0;
    let query = `SELECT id, workspace_id, project_id, entity_type, entity_id, change_type, change_data, user_id, user_email, timestamp, created_at FROM changes WHERE entity_type = $1 AND entity_id = $2 AND workspace_id = $3`;
    const params: any[] = [entityType, entityId, workspaceId];
    let idx = 4;
    if (options.since) { query += ` AND timestamp >= $${idx}`; params.push(options.since); idx++; }
    if (options.until) { query += ` AND timestamp <= $${idx}`; params.push(options.until); idx++; }
    if (options.changeType) { query += ` AND change_type = $${idx}`; params.push(options.changeType); idx++; }
    const countResult = await pool.query(`SELECT COUNT(*) as total FROM (${query}) as filtered`, params);
    const total = parseInt(countResult.rows[0].total);
    query += ` ORDER BY timestamp DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);
    const result = await pool.query(query, params);
    return { changes: result.rows, total, limit, offset };
  }

  async getRecentChanges(workspaceId: string, options: GetChangesOptions = {}): Promise<ChangesResponse> {
    const limit = options.limit || 50;
    const offset = options.offset || 0;
    let query = `SELECT id, workspace_id, project_id, entity_type, entity_id, change_type, change_data, user_id, user_email, timestamp, created_at FROM changes WHERE workspace_id = $1`;
    const params: any[] = [workspaceId];
    let idx = 2;
    if (options.since) { query += ` AND timestamp >= $${idx}`; params.push(options.since); idx++; }
    if (options.until) { query += ` AND timestamp <= $${idx}`; params.push(options.until); idx++; }
    if (options.entityType) { query += ` AND entity_type = $${idx}`; params.push(options.entityType); idx++; }
    if (options.changeType) { query += ` AND change_type = $${idx}`; params.push(options.changeType); idx++; }
    const countResult = await pool.query(`SELECT COUNT(*) as total FROM (${query}) as filtered`, params);
    const total = parseInt(countResult.rows[0].total);
    query += ` ORDER BY timestamp DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);
    const result = await pool.query(query, params);
    return { changes: result.rows, total, limit, offset };
  }

  async getChangeById(changeId: string, workspaceId: string): Promise<Change | null> {
    const result = await pool.query(
      `SELECT id, workspace_id, project_id, entity_type, entity_id, change_type, change_data, user_id, user_email, timestamp, created_at FROM changes WHERE id = $1 AND workspace_id = $2`,
      [changeId, workspaceId]
    );
    return result.rows.length === 0 ? null : result.rows[0];
  }
}

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
