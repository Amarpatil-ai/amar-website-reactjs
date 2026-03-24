import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';

const prisma = new PrismaClient();
const router = Router();

router.get('/profile', async (_req: Request, res: Response) => {
  const profile = await prisma.profile.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!profile) {
    sendError(res, 'NOT_FOUND', 'Profile not found', 404);
    return;
  }
  sendSuccess(res, profile);
});

router.get('/experience', async (_req: Request, res: Response) => {
  const items = await prisma.experience.findMany({ orderBy: { sortOrder: 'asc' } });
  sendSuccess(res, items);
});

router.get('/projects', async (_req: Request, res: Response) => {
  const items = await prisma.project.findMany({ orderBy: { sortOrder: 'asc' } });
  sendSuccess(res, items);
});

router.get('/skills', async (_req: Request, res: Response) => {
  const items = await prisma.skill.findMany({
    where: { showOnFrontend: true },
    orderBy: { sortOrder: 'asc' },
  });
  const grouped = items.reduce<Record<string, string[]>>((acc, s) => {
    if (!acc[s.group]) acc[s.group] = [];
    acc[s.group].push(s.name);
    return acc;
  }, {});
  sendSuccess(res, grouped);
});

router.get('/certifications', async (_req: Request, res: Response) => {
  const items = await prisma.certification.findMany({ orderBy: { sortOrder: 'asc' } });
  sendSuccess(res, items);
});

router.get('/cms', async (_req: Request, res: Response) => {
  const [serviceCardsRow, educationRow, homePageRow] = await Promise.all([
    prisma.siteSection.findUnique({ where: { id: 'serviceCards' } }),
    prisma.siteSection.findUnique({ where: { id: 'education' } }),
    prisma.siteSection.findUnique({ where: { id: 'homePageImages' } }),
  ]);
  const homePage = (homePageRow?.content as Record<string, unknown>) ?? {};
  sendSuccess(res, {
    serviceCards: (serviceCardsRow?.content as unknown[]) ?? [],
    education: (educationRow?.content as unknown[]) ?? [],
    homePageImages: { aboutImageUrl: '/about.png', heroImageUrl: null, ...homePage },
  });
});

// Published blogs only, newest first
router.get('/blogs', async (_req: Request, res: Response) => {
  const now = new Date();
  const items = await prisma.blogPost.findMany({
    where: { publishedAt: { lte: now } },
    orderBy: { publishedAt: 'desc' },
  });
  sendSuccess(res, items);
});

router.get('/blogs/:idOrSlug', async (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  const now = new Date();
  const post = await prisma.blogPost.findFirst({
    where: {
      publishedAt: { lte: now },
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: { _count: { select: { comments: { where: { isApproved: true } } } } },
  });
  if (!post) {
    sendError(res, 'NOT_FOUND', 'Blog post not found', 404);
    return;
  }
  sendSuccess(res, post);
});

// Public: get approved comments for a post
router.get('/blogs/:idOrSlug/comments', async (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  const now = new Date();
  const post = await prisma.blogPost.findFirst({
    where: { publishedAt: { lte: now }, OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    select: { id: true },
  });
  if (!post) { sendError(res, 'NOT_FOUND', 'Blog post not found', 404); return; }

  const comments = await prisma.blogComment.findMany({
    where: { postId: post.id, isApproved: true },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, message: true, createdAt: true },
  });
  sendSuccess(res, comments);
});

const commentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(80),
  email: z.string().email().optional().or(z.literal('')),
  message: z.string().min(1, 'Message is required').max(2000),
});

// Public: submit a comment
router.post('/blogs/:idOrSlug/comments', async (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  const parsed = commentSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const now = new Date();
  const post = await prisma.blogPost.findFirst({
    where: { publishedAt: { lte: now }, OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    select: { id: true },
  });
  if (!post) { sendError(res, 'NOT_FOUND', 'Blog post not found', 404); return; }

  const comment = await prisma.blogComment.create({
    data: {
      postId: post.id,
      name: parsed.data.name.trim(),
      email: parsed.data.email?.trim() || null,
      message: parsed.data.message.trim(),
      isApproved: true,
    },
    select: { id: true, name: true, message: true, createdAt: true },
  });
  sendSuccess(res, comment, 201);
});

router.get('/resume', async (_req: Request, res: Response) => {
  const settings = await prisma.publicSettings.findUnique({
    where: { id: 'default' },
  });
  if (!settings?.activeResumeVersionId) {
    sendError(res, 'NOT_FOUND', 'No active resume configured', 404);
    return;
  }
  const version = await prisma.resumeVersion.findUnique({
    where: { id: settings.activeResumeVersionId },
  });
  if (!version) {
    sendError(res, 'NOT_FOUND', 'Active resume not found', 404);
    return;
  }
  sendSuccess(res, {
    content: version.content,
    templateKey: settings.activeTemplateKey ?? 'modern',
  });
});

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email(),
  subject: z.string().optional(),
  message: z.string().min(1, 'Message is required'),
});

router.post('/contact', async (req: Request, res: Response) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  await prisma.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject ?? null,
      message: parsed.data.message,
    },
  });
  sendSuccess(res, { message: 'Message sent successfully' }, 201);
});

export default router;
