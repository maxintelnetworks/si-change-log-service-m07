// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { errorResponse } from '../utils/response';
import { JWTPayload } from '../types';

export interface AuthRequest extends Request {
  user?: JWTPayload;
  token?: string;
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      errorResponse(res, 'No authorization token provided', 401);
      return;
    }
    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    req.user = payload;
    req.token = token;
    next();
  } catch (error) {
    errorResponse(res, 'Invalid or expired token', 401);
  }
}

export function optionalAuthMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const payload = verifyToken(token);
      req.user = payload;
      req.token = token;
    }
    next();
  } catch (error) {
    next();
  }
}

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
