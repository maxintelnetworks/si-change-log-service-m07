// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

import { Router, Response } from 'express';
import { ActionsService } from '../services/actions.service';
import { successResponse, errorResponse } from '../utils/response';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { ExecuteActionRequest } from '../types';

const router = Router();
const actionsService = new ActionsService();

router.use(authMiddleware);

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return errorResponse(res, 'User not authenticated', 401);
    const actions = actionsService.getActions({ projectId: req.query.projectId as string, entityType: req.query.entityType as string });
    return successResponse(res, { actions });
  } catch (error: any) {
    return errorResponse(res, error.message || 'Failed to fetch actions', 400);
  }
});

router.post('/execute', async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return errorResponse(res, 'User not authenticated', 401);
    const request = req.body as ExecuteActionRequest;
    if (!request.actionId) return errorResponse(res, 'Action ID is required', 400);
    const result = await actionsService.executeAction(request, req.user.workspaceId);
    return successResponse(res, result);
  } catch (error: any) {
    return errorResponse(res, error.message || 'Failed to execute action', 400);
  }
});

export default router;

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
