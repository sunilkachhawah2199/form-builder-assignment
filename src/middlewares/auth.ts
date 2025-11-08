import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
import { AppError } from '../utils/errorHandler.js';

export const adminAuth = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new AppError('Authentication token is required', 401);
    }

    // Simple token-based authentication
    // In production, you might want to use JWT or more sophisticated auth
    if (token !== process.env.ADMIN_TOKEN) {
      throw new AppError('Invalid authentication token', 403);
    }

    req.adminAuth = true;
    next();
  } catch (error) {
    next(error);
  }
};