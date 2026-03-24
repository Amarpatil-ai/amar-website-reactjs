import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

const serviceCardSchema = z.object({
  id: z.string(),
  icon: z.string(),
  title: z.string(),
  description: z.string(),
});

const educationEntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  period: z.string(),
  subtitle: z.string(),
  description: z.string(),
});

const homePageImagesSchema = z.object({
  aboutImageUrl: z.string().optional().nullable(),
  heroImageUrl: z.string().optional().nullable(),
});

const cmsUpdateSchema = z.object({
  serviceCards: z.array(serviceCardSchema).optional(),
  education: z.array(educationEntrySchema).optional(),
  homePageImages: homePageImagesSchema.optional(),
});

const defaultHomePageImages = { aboutImageUrl: '/about.png', heroImageUrl: null };

// Public: get all site sections
router.get('/public', async (_req: Request, res: Response) => {
  const [serviceCardsRow, educationRow, homePageRow] = await Promise.all([
    prisma.siteSection.findUnique({ where: { id: 'serviceCards' } }),
    prisma.siteSection.findUnique({ where: { id: 'education' } }),
    prisma.siteSection.findUnique({ where: { id: 'homePageImages' } }),
  ]);
  const homePage = (homePageRow?.content as Record<string, unknown>) ?? {};
  sendSuccess(res, {
    serviceCards: (serviceCardsRow?.content as unknown[]) ?? [],
    education: (educationRow?.content as unknown[]) ?? [],
    homePageImages: { ...defaultHomePageImages, ...homePage },
  });
});

// Admin: get all
router.get('/', authMiddleware, async (_req: Request, res: Response) => {
  const [serviceCardsRow, educationRow, homePageRow] = await Promise.all([
    prisma.siteSection.findUnique({ where: { id: 'serviceCards' } }),
    prisma.siteSection.findUnique({ where: { id: 'education' } }),
    prisma.siteSection.findUnique({ where: { id: 'homePageImages' } }),
  ]);
  const homePage = (homePageRow?.content as Record<string, unknown>) ?? {};
  sendSuccess(res, {
    serviceCards: (serviceCardsRow?.content as unknown[]) ?? [],
    education: (educationRow?.content as unknown[]) ?? [],
    homePageImages: { ...defaultHomePageImages, ...homePage },
  });
});

// Admin: update
router.put('/', authMiddleware, async (req: Request, res: Response) => {
  const parsed = cmsUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
    return;
  }
  const { serviceCards, education, homePageImages } = parsed.data;
  if (serviceCards !== undefined) {
    await prisma.siteSection.upsert({
      where: { id: 'serviceCards' },
      update: { content: serviceCards },
      create: { id: 'serviceCards', content: serviceCards },
    });
  }
  if (education !== undefined) {
    await prisma.siteSection.upsert({
      where: { id: 'education' },
      update: { content: education },
      create: { id: 'education', content: education },
    });
  }
  if (homePageImages !== undefined) {
    await prisma.siteSection.upsert({
      where: { id: 'homePageImages' },
      update: { content: homePageImages },
      create: { id: 'homePageImages', content: homePageImages },
    });
  }
  const [serviceCardsRow, educationRow, homePageRow] = await Promise.all([
    prisma.siteSection.findUnique({ where: { id: 'serviceCards' } }),
    prisma.siteSection.findUnique({ where: { id: 'education' } }),
    prisma.siteSection.findUnique({ where: { id: 'homePageImages' } }),
  ]);
  const homePage = (homePageRow?.content as Record<string, unknown>) ?? {};
  sendSuccess(res, {
    serviceCards: (serviceCardsRow?.content as unknown[]) ?? [],
    education: (educationRow?.content as unknown[]) ?? [],
    homePageImages: { ...defaultHomePageImages, ...homePage },
  });
});

export default router;
