import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();
router.use(authMiddleware);

const achievementSchema = z.object({ text: z.string(), metric: z.string().optional() });
const createSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  period: z.string().min(1),
  description: z.string().optional(),
  achievements: z.array(achievementSchema).optional(),
  sortOrder: z.number().optional(),
});

const updateSchema = createSchema.partial();

router.get('/', async (_req: Request, res: Response) => {
  const items = await prisma.experience.findMany({ orderBy: { sortOrder: 'asc' } });
  sendSuccess(res, items);
});

router.post('/', async (req: Request, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const item = await prisma.experience.create({ data: parsed.data });
  sendSuccess(res, item, 201);
});

router.put('/:id', async (req: Request, res: Response) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const item = await prisma.experience.update({
    where: { id: req.params.id },
    data: parsed.data,
  });
  sendSuccess(res, item);
});

router.delete('/:id', async (req: Request, res: Response) => {
  await prisma.experience.delete({ where: { id: req.params.id } });
  sendSuccess(res, { deleted: true });
});

export default router;
