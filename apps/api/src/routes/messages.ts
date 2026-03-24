import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();
router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
  const offset = parseInt(req.query.offset as string) || 0;
  const [items, total] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.contactMessage.count(),
  ]);
  sendSuccess(res, { items, total });
});

router.patch('/:id/read', async (req: Request, res: Response) => {
  const item = await prisma.contactMessage.update({
    where: { id: req.params.id },
    data: { read: true },
  });
  sendSuccess(res, item);
});

router.delete('/:id', async (req: Request, res: Response) => {
  await prisma.contactMessage.delete({ where: { id: req.params.id } });
  sendSuccess(res, { deleted: true });
});

export default router;
