import { Response } from 'express';
import { AuthError, getUserById, login, register } from '../services/auth.service.js';
import type { ApiResponse, AuthRequest, AuthTokenPayload, SafeUser } from '../types/index.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

export async function registerHandler(req: AuthRequest, res: Response<ApiResponse<AuthTokenPayload>>) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: parsed.error.errors.map((e) => e.message),
    });
  }

  try {
    const data = await register(parsed.data);
    return res.status(201).json({ success: true, message: 'Registration successful', data });
  } catch (err) {
    if (err instanceof AuthError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        errors: err.errors,
      });
    }
    throw err;
  }
}

export async function loginHandler(req: AuthRequest, res: Response<ApiResponse<AuthTokenPayload>>) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: parsed.error.errors.map((e) => e.message),
    });
  }

  try {
    const data = await login(parsed.data);
    return res.json({ success: true, message: 'Login successful', data });
  } catch (err) {
    if (err instanceof AuthError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        errors: err.errors,
      });
    }
    throw err;
  }
}

export async function meHandler(req: AuthRequest, res: Response<ApiResponse<SafeUser>>) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const user = await getUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  return res.json({ success: true, message: 'Profile retrieved', data: user });
}
