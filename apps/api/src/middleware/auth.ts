import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { sendError } from '../utils/responses';

export interface JwtPayload {
  userId: string;
  role?: string;
  type: 'access' | 'refresh';
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    sendError(res, 'UNAUTHORIZED', 'Missing or invalid token', 401);
    return;
  }
  const token = auth.slice(7);
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret) as JwtPayload;
    if (decoded.type !== 'access') {
      sendError(res, 'UNAUTHORIZED', 'Invalid token type', 401);
      return;
    }
    (req as Request & { userId?: string; userRole?: string }).userId = decoded.userId;
    (req as Request & { userId?: string; userRole?: string }).userRole = decoded.role;
    next();
  } catch {
    sendError(res, 'UNAUTHORIZED', 'Invalid or expired token', 401);
  }
}

// Role-based middleware
export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userRole = (req as Request & { userRole?: string }).userRole;
    if (!userRole || !allowedRoles.includes(userRole)) {
      sendError(res, 'FORBIDDEN', 'Insufficient permissions', 403);
      return;
    }
    next();
  };
}
