import { NextFunction, Request, Response } from 'express';
import type { ApiResponse } from '../types/index.js';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response<ApiResponse<null>>,
  _next: NextFunction,
) {
  console.error(err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    errors: [err.message],
  });
}
