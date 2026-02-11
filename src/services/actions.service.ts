// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

import { Action, ExecuteActionRequest } from '../types';
import { ChangeLogService } from './changelog.service';

export class ActionsService {
  private changeLogService: ChangeLogService;

  constructor() {
    this.changeLogService = new ChangeLogService();
  }

  getActions(context: { projectId?: string; entityType?: string }): Action[] {
    const actions: Action[] = [];
    actions.push({ id: 'recent-activity', name: 'Get Recent Activity', description: 'Get recent changes across the workspace', requiresInput: [{ name: 'limit', type: 'number', required: false, description: 'Maximum number of changes (default: 50)' }, { name: 'since', type: 'date', required: false, description: 'Get changes since this date (ISO format)' }] });
    if (context.projectId) {
      actions.push({ id: 'project-change-summary', name: 'Project Change Summary', description: 'Get summary of changes for a project grouped by type', requiresInput: [{ name: 'days', type: 'number', required: false, description: 'Number of days to analyze (default: 30)' }] });
    }
    if (context.entityType) {
      actions.push({ id: 'entity-timeline', name: 'Entity Timeline', description: 'Get chronological timeline of entity changes', requiresInput: [{ name: 'entityId', type: 'string', required: true, description: 'ID of the entity' }] });
    }
    return actions;
  }

  async executeAction(request: ExecuteActionRequest, workspaceId: string): Promise<any> {
    switch (request.actionId) {
      case 'recent-activity': return this.executeRecentActivity(request, workspaceId);
      case 'project-change-summary': return this.executeProjectChangeSummary(request, workspaceId);
      case 'entity-timeline': return this.executeEntityTimeline(request, workspaceId);
      default: throw new Error(`Unknown action: ${request.actionId}`);
    }
  }

  private async executeRecentActivity(request: ExecuteActionRequest, workspaceId: string): Promise<any> {
    const limit = request.input?.limit || 50;
    const since = request.input?.since ? new Date(request.input.since) : undefined;
    const result = await this.changeLogService.getRecentChanges(workspaceId, { limit, since });
    return { success: true, changes: result.changes, total: result.total, message: `Retrieved ${result.changes.length} recent changes` };
  }

  private async executeProjectChangeSummary(request: ExecuteActionRequest, workspaceId: string): Promise<any> {
    if (!request.context.projectId) throw new Error('Project ID is required');
    const days = request.input?.days || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);
    const result = await this.changeLogService.getProjectChanges(request.context.projectId, workspaceId, { since });
    const summary: Record<string, number> = {};
    const byEntity: Record<string, number> = {};
    result.changes.forEach((change) => {
      summary[change.change_type] = (summary[change.change_type] || 0) + 1;
      byEntity[change.entity_type] = (byEntity[change.entity_type] || 0) + 1;
    });
    return { success: true, period: `${days} days`, totalChanges: result.total, byChangeType: summary, byEntityType: byEntity, recentChanges: result.changes.slice(0, 10) };
  }

  private async executeEntityTimeline(request: ExecuteActionRequest, workspaceId: string): Promise<any> {
    if (!request.context.entityType) throw new Error('Entity type is required');
    if (!request.input?.entityId) throw new Error('Entity ID is required');
    const result = await this.changeLogService.getEntityChanges(request.context.entityType, request.input.entityId, workspaceId);
    return { success: true, entityType: request.context.entityType, entityId: request.input.entityId, timeline: result.changes, totalChanges: result.total };
  }
}

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
