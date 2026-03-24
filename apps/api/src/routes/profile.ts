import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();
router.use(authMiddleware);

const optionalString = () => z.union([z.string(), z.null()]).optional();

const updateSchema = z.object({
  fullName: z.string().optional(),
  title: z.string().optional(),
  tagline: optionalString(),
  bio: optionalString(),
  email: z.union([z.string().email(), z.literal(''), z.null()]).optional(),
  phone: optionalString(),
  location: optionalString(),
  linkedIn: optionalString(),
  github: optionalString(),
  twitter: optionalString(),
  photoUrl: optionalString(),
  metrics: z.record(z.unknown()).optional(),
});

router.get('/', async (_req: Request, res: Response) => {
  const profile = await prisma.profile.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!profile) {
    sendSuccess(res, {
      id: '',
      fullName: '',
      title: '',
      tagline: null,
      bio: null,
      email: null,
      phone: null,
      location: null,
      linkedIn: null,
      github: null,
      twitter: null,
      photoUrl: null,
      metrics: null,
    });
    return;
  }
  sendSuccess(res, profile);
});

router.put('/', async (req: Request, res: Response) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  let profile = await prisma.profile.findFirst();
  const data = parsed.data as Record<string, unknown>;
  const emailVal = data.email === '' || data.email === undefined || data.email === null ? null : (data.email as string);
  if (profile) {
    profile = await prisma.profile.update({
      where: { id: profile.id },
      data: { ...data, email: emailVal },
    });
  } else {
    profile = await prisma.profile.create({
      data: {
        fullName: (data.fullName as string) ?? 'Unknown',
        title: (data.title as string) ?? 'PM',
        ...data,
        email: emailVal,
      },
    });
  }
  sendSuccess(res, profile);
});

export default router;
