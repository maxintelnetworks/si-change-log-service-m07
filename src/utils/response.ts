// ===== MODULE_PHASE_HEADER =====
// MODULE: CHANGE_LOG_SERVICE
// LEDGER_ID: PL-M07-CHANGES
// VERSION: v1.0
// ===============================

import { Response } from 'express';
import { ApiResponse } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function successResponse<T>(res: Response, data: T, statusCode: number = 200): Response {
  const response: ApiResponse<T> = {
    success: true,
    data,
    error: null,
    meta: { requestId: uuidv4(), timestamp: new Date().toISOString() },
  };
  return res.status(statusCode).json(response);
}

export function errorResponse(res: Response, message: string, statusCode: number = 400, code?: string): Response {
  const response: ApiResponse = {
    success: false,
    data: null,
    error: { message, code },
    meta: { requestId: uuidv4(), timestamp: new Date().toISOString() },
  };
  return res.status(statusCode).json(response);
}

// ===== MODULE_PHASE_FOOTER =====
// MODULE: CHANGE_LOG_SERVICE
// QC_STATUS: corrected
// LAST_QC_RUN: 2026-01-14
// ===============================
