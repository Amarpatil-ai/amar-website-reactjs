import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1).optional(),
  excerpt: z.string().optional().nullable(),
  content: z.string().min(1),
  imageUrl: z.string().optional().nullable(),
  additionalImages: z.array(z.string()).optional().nullable(),
  author: z.string().optional().nullable(),
  publishedAt: z.string().optional(), // ISO date
});

const updateSchema = createSchema.partial();

// Admin: list all (including future/unpublished), with comment counts
router.get('/', authMiddleware, async (_req: Request, res: Response) => {
  const items = await prisma.blogPost.findMany({
    orderBy: { publishedAt: 'desc' },
    include: { _count: { select: { comments: true } } },
  });
  sendSuccess(res, items);
});

// Admin: get one (for edit)
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  const post = await prisma.blogPost.findUnique({ where: { id: req.params.id } });
  if (!post) {
    sendError(res, 'NOT_FOUND', 'Blog post not found', 404);
    return;
  }
  sendSuccess(res, post);
});

// Admin: create
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const { title, slug, excerpt, content, imageUrl, additionalImages, author, publishedAt } = parsed.data;
  const slugVal = slug?.trim() || toSlug(title);
  const publishedAtDate = publishedAt ? new Date(publishedAt) : new Date();
  const existing = await prisma.blogPost.findUnique({ where: { slug: slugVal } });
  let finalSlug = slugVal;
  if (existing) {
    let n = 1;
    while (await prisma.blogPost.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${slugVal}-${n}`;
      n++;
    }
  }
  const item = await prisma.blogPost.create({
    data: {
      title,
      slug: finalSlug,
      excerpt: excerpt ?? null,
      content,
      imageUrl: imageUrl ?? null,
      additionalImages: additionalImages ?? null,
      author: author ?? null,
      publishedAt: publishedAtDate,
    },
  });
  sendSuccess(res, item, 201);
});

// Admin: update
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const data: Record<string, unknown> = { ...parsed.data };
  if (data.slug !== undefined && typeof data.slug === 'string') {
    const other = await prisma.blogPost.findFirst({
      where: { slug: data.slug, id: { not: req.params.id } },
    });
    if (other) {
      sendError(res, 'CONFLICT', 'Slug already in use', 409);
      return;
    }
  }
  if (data.publishedAt !== undefined && typeof data.publishedAt === 'string') {
    data.publishedAt = new Date(data.publishedAt);
  }
  if (data.additionalImages !== undefined && !Array.isArray(data.additionalImages)) {
    data.additionalImages = null;
  }
  const item = await prisma.blogPost.update({
    where: { id: req.params.id },
    data: data as Parameters<typeof prisma.blogPost.update>[0]['data'],
  });
  sendSuccess(res, item);
});

// Admin: delete post
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  await prisma.blogPost.delete({ where: { id: req.params.id } });
  sendSuccess(res, { deleted: true });
});

// Admin: list all comments for a post
router.get('/:id/comments', authMiddleware, async (req: Request, res: Response) => {
  const comments = await prisma.blogComment.findMany({
    where: { postId: req.params.id },
    orderBy: { createdAt: 'desc' },
  });
  sendSuccess(res, comments);
});

// Admin: approve / un-approve a comment
router.patch('/comments/:commentId', authMiddleware, async (req: Request, res: Response) => {
  const { isApproved } = req.body;
  if (typeof isApproved !== 'boolean') {
    sendError(res, 'VALIDATION_ERROR', 'isApproved must be a boolean', 400);
    return;
  }
  const comment = await prisma.blogComment.update({
    where: { id: req.params.commentId },
    data: { isApproved },
  });
  sendSuccess(res, comment);
});

// Admin: delete a single comment
router.delete('/comments/:commentId', authMiddleware, async (req: Request, res: Response) => {
  await prisma.blogComment.delete({ where: { id: req.params.commentId } });
  sendSuccess(res, { deleted: true });
});

export default router;
