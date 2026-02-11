// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

export interface ApiResponse<T = any> {
  success: boolean;
  data: T | null;
  error: { message: string; code?: string } | null;
  meta?: { requestId?: string; timestamp?: string };
}

export interface JWTPayload {
  userId: string;
  email: string;
  orgId: string;
  workspaceId: string;
  role: string;
}

export interface Change {
  id: string;
  workspace_id: string;
  project_id: string | null;
  entity_type: string;
  entity_id: string | null;
  change_type: string;
  change_data: Record<string, any> | null;
  user_id: string | null;
  user_email: string | null;
  timestamp: Date;
  created_at: Date;
}

export interface RecordChangeRequest {
  projectId?: string;
  entityType: string;
  entityId?: string;
  changeType: string;
  changeData?: Record<string, any>;
}

export interface GetChangesOptions {
  limit?: number;
  offset?: number;
  since?: Date;
  until?: Date;
  entityType?: string;
  changeType?: string;
}

export interface ChangesResponse {
  changes: Change[];
  total: number;
  limit: number;
  offset: number;
}

export interface Action {
  id: string;
  name: string;
  description: string;
  requiresInput?: ActionInput[];
}

export interface ActionInput {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date';
  required: boolean;
  description: string;
}

export interface ExecuteActionRequest {
  actionId: string;
  context: { projectId?: string; entityType?: string; entityId?: string };
  input?: Record<string, any>;
}

export enum ChangeType {
  CREATED = 'created',
  UPDATED = 'updated',
  DELETED = 'deleted',
  RESTORED = 'restored',
  ARCHIVED = 'archived',
  PUBLISHED = 'published',
  UNPUBLISHED = 'unpublished',
}

export enum EntityType {
  PROJECT = 'project',
  SITE = 'site',
  PAGE = 'page',
  KEYWORD = 'keyword',
  CLUSTER = 'cluster',
  WORKSPACE = 'workspace',
}

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
