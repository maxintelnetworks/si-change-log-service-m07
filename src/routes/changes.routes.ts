// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

import { Router, Response } from 'express';
import { ChangeLogService } from '../services/changelog.service';
import { successResponse, errorResponse } from '../utils/response';
import { authMiddleware, optionalAuthMiddleware, AuthRequest } from '../middleware/auth';
import { RecordChangeRequest, GetChangesOptions } from '../types';

const router = Router();
const changeLogService = new ChangeLogService();

router.post('/', optionalAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const request = req.body as RecordChangeRequest;
    if (!request.entityType || !request.changeType) return errorResponse(res, 'Entity type and change type are required', 400);
    const workspaceId = req.body.workspaceId || req.user?.workspaceId;
    if (!workspaceId) return errorResponse(res, 'Workspace ID is required', 400);
    const change = await changeLogService.recordChange(workspaceId, req.user?.userId || null, req.user?.email || null, request);
    return successResponse(res, { change, message: 'Change recorded successfully' }, 201);
  } catch (error: any) {
    return errorResponse(res, error.message || 'Failed to record change', 400);
  }
});

router.get('/:changeId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return errorResponse(res, 'User not authenticated', 401);
    const change = await changeLogService.getChangeById(req.params.changeId, req.user.workspaceId);
    if (!change) return errorResponse(res, 'Change not found', 404);
    return successResponse(res, { change });
  } catch (error: any) {
    return errorResponse(res, error.message || 'Failed to fetch change', 400);
  }
});

router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return errorResponse(res, 'User not authenticated', 401);
    const options: GetChangesOptions = {
      limit: parseInt(req.query.limit as string) || 50,
      offset: parseInt(req.query.offset as string) || 0,
      since: req.query.since ? new Date(req.query.since as string) : undefined,
      until: req.query.until ? new Date(req.query.until as string) : undefined,
      entityType: req.query.entityType as string,
      changeType: req.query.changeType as string,
    };
    const result = await changeLogService.getRecentChanges(req.user.workspaceId, options);
    return successResponse(res, result);
  } catch (error: any) {
    return errorResponse(res, error.message || 'Failed to fetch changes', 400);
  }
});

export default router;

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
