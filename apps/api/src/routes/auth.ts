import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { env } from '../config/env';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function signTokens(userId: string, role: string) {
  const access = jwt.sign(
    { userId, role, type: 'access' as const },
    env.jwtAccessSecret,
    { expiresIn: 15 * 60 }
  );
  const refresh = jwt.sign(
    { userId, role, type: 'refresh' as const },
    env.jwtRefreshSecret,
    { expiresIn: 7 * 24 * 60 * 60 }
  );
  return { access, refresh };
}

router.post('/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    return;
  }
  const { access, refresh } = signTokens(user.id, user.role);
  sendSuccess(res, { accessToken: access, refreshToken: refresh, role: user.role });
});

router.post('/refresh', async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    sendError(res, 'MISSING_TOKEN', 'Refresh token required', 400);
    return;
  }
  try {
    const decoded = jwt.verify(refreshToken, env.jwtRefreshSecret) as { userId: string; role?: string; type: string };
    if (decoded.type !== 'refresh') {
      sendError(res, 'INVALID_TOKEN', 'Invalid token type', 401);
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: decoded.userId }, select: { role: true } });
    const role = user?.role || decoded.role || 'admin';
    const { access, refresh } = signTokens(decoded.userId, role);
    sendSuccess(res, { accessToken: access, refreshToken: refresh, role });
  } catch {
    sendError(res, 'INVALID_TOKEN', 'Invalid or expired refresh token', 401);
  }
});

router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  const userId = (req as Request & { userId?: string }).userId;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true, createdAt: true },
  });
  if (!user) {
    sendError(res, 'NOT_FOUND', 'User not found', 404);
    return;
  }
  sendSuccess(res, { ...user, createdAt: user.createdAt.toISOString() });
});

const updateAccountSchema = z.object({
  email: z.string().email().optional(),
  currentPassword: z.string().min(1).optional(),
  newPassword: z.string().min(6, 'Password must be at least 6 characters').optional(),
}).refine(
  (data) => data.newPassword == null || (data.currentPassword != null && data.currentPassword.length > 0),
  { message: 'Current password required to set new password', path: ['currentPassword'] }
);

router.put('/me', authMiddleware, async (req: Request, res: Response) => {
  const userId = (req as Request & { userId?: string }).userId;
  const parsed = updateAccountSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    sendError(res, 'NOT_FOUND', 'User not found', 404);
    return;
  }
  const { email, currentPassword, newPassword } = parsed.data;
  const updates: { email?: string; passwordHash?: string } = {};
  if (email != null) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== userId) {
      sendError(res, 'CONFLICT', 'Email already in use', 409);
      return;
    }
    updates.email = email;
  }
  if (newPassword != null && currentPassword != null) {
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      sendError(res, 'INVALID_CREDENTIALS', 'Current password is incorrect', 401);
      return;
    }
    updates.passwordHash = await bcrypt.hash(newPassword, 10);
  }
  if (Object.keys(updates).length === 0) {
    sendSuccess(res, { id: user.id, email: user.email, createdAt: user.createdAt.toISOString() });
    return;
  }
  const updated = await prisma.user.update({
    where: { id: userId },
    data: updates,
    select: { id: true, email: true, createdAt: true },
  });
  sendSuccess(res, { ...updated, createdAt: updated.createdAt.toISOString() });
});

export default router;
