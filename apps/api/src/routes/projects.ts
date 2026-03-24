import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();
router.use(authMiddleware);

const createSchema = z.object({
  title: z.string().min(1),
  client: z.string().optional(),
  period: z.string().optional(),
  problem: z.string().min(1),
  approach: z.string().min(1),
  results: z.string().min(1),
  technologies: z.string().optional(),
  sortOrder: z.number().optional(),
});

const updateSchema = createSchema.partial();

router.get('/', async (_req: Request, res: Response) => {
  const items = await prisma.project.findMany({ orderBy: { sortOrder: 'asc' } });
  sendSuccess(res, items);
});

router.post('/', async (req: Request, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const item = await prisma.project.create({ data: parsed.data });
  sendSuccess(res, item, 201);
});

router.put('/:id', async (req: Request, res: Response) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const item = await prisma.project.update({
    where: { id: req.params.id },
    data: parsed.data,
  });
  sendSuccess(res, item);
});

router.delete('/:id', async (req: Request, res: Response) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  sendSuccess(res, { deleted: true });
});

export default router;
