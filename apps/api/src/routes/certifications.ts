import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();
router.use(authMiddleware);

const createSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().min(1),
  date: z.string().optional(),
  url: z.string().url().optional().or(z.literal('')),
  sortOrder: z.number().optional(),
});

const updateSchema = createSchema.partial();

router.get('/', async (_req: Request, res: Response) => {
  const items = await prisma.certification.findMany({ orderBy: { sortOrder: 'asc' } });
  sendSuccess(res, items);
});

router.post('/', async (req: Request, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const data = { ...parsed.data, url: parsed.data.url || undefined };
  const item = await prisma.certification.create({ data });
  sendSuccess(res, item, 201);
});

router.put('/:id', async (req: Request, res: Response) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const data = { ...parsed.data, url: parsed.data.url || undefined };
  const item = await prisma.certification.update({
    where: { id: req.params.id },
    data,
  });
  sendSuccess(res, item);
});

router.delete('/:id', async (req: Request, res: Response) => {
  await prisma.certification.delete({ where: { id: req.params.id } });
  sendSuccess(res, { deleted: true });
});

export default router;
