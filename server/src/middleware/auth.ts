import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { ApiResponse, AuthRequest, JwtPayload } from '../types/index.js';

export function authenticate(req: AuthRequest, res: Response<ApiResponse<null>>, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
      errors: ['Missing or invalid Authorization header'],
    });
  }

  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      errors: ['Please log in again'],
    });
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response<ApiResponse<null>>, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        errors: [`Required role: ${roles.join(' or ')}`],
      });
    }
    next();
  };
}
