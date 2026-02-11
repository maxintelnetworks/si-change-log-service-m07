// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

import { Router, Response } from 'express';
import { ChangeLogService } from '../services/changelog.service';
import { successResponse, errorResponse } from '../utils/response';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { GetChangesOptions } from '../types';

const router = Router();
const changeLogService = new ChangeLogService();

router.use(authMiddleware);

router.get('/:projectId/changes', async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return errorResponse(res, 'User not authenticated', 401);
    const options: GetChangesOptions = {
      limit: parseInt(req.query.limit as string) || 100,
      offset: parseInt(req.query.offset as string) || 0,
      since: req.query.since ? new Date(req.query.since as string) : undefined,
      until: req.query.until ? new Date(req.query.until as string) : undefined,
      entityType: req.query.entityType as string,
      changeType: req.query.changeType as string,
    };
    const result = await changeLogService.getProjectChanges(req.params.projectId, req.user.workspaceId, options);
    return successResponse(res, result);
  } catch (error: any) {
    return errorResponse(res, error.message || 'Failed to fetch project changes', 400);
  }
});

export default router;

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
