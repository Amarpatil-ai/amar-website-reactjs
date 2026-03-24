import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';
import { resumeSchema } from '@pm-portfolio/shared';
import { pdfService } from '../services/pdfService';

const prisma = new PrismaClient();
const router = Router();

router.get('/versions', authMiddleware, async (_req: Request, res: Response) => {
  const items = await prisma.resumeVersion.findMany({
    orderBy: { createdAt: 'desc' },
  });
  sendSuccess(res, items);
});

function contentMatches(a: unknown, b: unknown): boolean {
  return sortedStringify(a) === sortedStringify(b);
}

function sortedStringify(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return '[' + obj.map(sortedStringify).join(',') + ']';
  const keys = Object.keys(obj as object).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + sortedStringify((obj as Record<string, unknown>)[k])).join(',') + '}';
}

router.post('/versions', authMiddleware, async (req: Request, res: Response) => {
  const parsed = resumeSchema.safeParse(req.body.content ?? req.body);
  if (!parsed.success) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid resume content', 400, parsed.error.errors);
    return;
  }
  const newContent = parsed.data as object;

  const existing = await prisma.resumeVersion.findMany();
  const duplicate = existing.find((v) => contentMatches(v.content, newContent));
  if (duplicate) {
    sendSuccess(res, { ...duplicate, unchanged: true }, 200);
    return;
  }

  const userId = (req as Request & { userId?: string }).userId;
  const item = await prisma.resumeVersion.create({
    data: {
      content: newContent,
      createdBy: userId,
    },
  });
  sendSuccess(res, item, 201);
});

router.get('/versions/:id', authMiddleware, async (req: Request, res: Response) => {
  const item = await prisma.resumeVersion.findUnique({
    where: { id: req.params.id },
  });
  if (!item) sendError(res, 'NOT_FOUND', 'Resume version not found', 404);
  else sendSuccess(res, item);
});

router.get('/templates', async (_req: Request, res: Response) => {
  const items = await prisma.resumeTemplate.findMany();
  sendSuccess(res, items);
});

router.get('/settings', authMiddleware, async (_req: Request, res: Response) => {
  const settings = await prisma.publicSettings.findUnique({
    where: { id: 'default' },
  });
  if (!settings) sendError(res, 'NOT_FOUND', 'Settings not found', 404);
  else sendSuccess(res, settings);
});

router.put('/settings', authMiddleware, async (req: Request, res: Response) => {
  const { activeResumeVersionId, activeTemplateKey } = req.body;
  const settings = await prisma.publicSettings.upsert({
    where: { id: 'default' },
    update: {
      activeResumeVersionId: activeResumeVersionId ?? undefined,
      activeTemplateKey: activeTemplateKey ?? undefined,
    },
    create: {
      id: 'default',
      activeResumeVersionId,
      activeTemplateKey,
    },
  });
  sendSuccess(res, settings);
});

// Auth-protected export from content (preview download)
// Uses raw body content without strict validation so all data flows through even if
// some fields have empty strings (e.g. while the editor is mid-edit).
router.post('/export/preview', authMiddleware, async (req: Request, res: Response) => {
  const rawContent = req.body.content ?? req.body;
  if (!rawContent || typeof rawContent !== 'object' || Array.isArray(rawContent)) {
    sendError(res, 'VALIDATION_ERROR', 'Invalid resume content', 400);
    return;
  }
  const templateParam = req.body.templateKey as string | undefined;
  const settings = await prisma.publicSettings.findUnique({ where: { id: 'default' } });
  const templateKey = templateParam ?? settings?.activeTemplateKey ?? 'gradient';

  const profileRow = await prisma.profile.findFirst();
  const profile = profileRow
    ? {
        fullName: profileRow.fullName,
        title: profileRow.title,
        email: profileRow.email ?? undefined,
        phone: profileRow.phone ?? undefined,
        location: profileRow.location ?? undefined,
        photoUrl: profileRow.photoUrl ?? undefined,
      }
    : null;

  const pdf = await pdfService.generatePdf(
    rawContent as Record<string, unknown>,
    templateKey,
    profile
  );

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="resume-preview.pdf"');
  res.send(pdf);
});

// Auth-protected export for a specific version (admin)
router.get('/export/:versionId', authMiddleware, async (req: Request, res: Response) => {
  const { versionId } = req.params;
  const templateParam = req.query.template as string | undefined;
  const settings = await prisma.publicSettings.findUnique({ where: { id: 'default' } });
  const templateKey = templateParam ?? settings?.activeTemplateKey ?? 'gradient';

  const version = await prisma.resumeVersion.findUnique({ where: { id: versionId } });
  if (!version) {
    sendError(res, 'NOT_FOUND', 'Resume version not found', 404);
    return;
  }

  const profileRow = await prisma.profile.findFirst();
  const profile = profileRow
    ? {
        fullName: profileRow.fullName,
        title: profileRow.title,
        email: profileRow.email ?? undefined,
        phone: profileRow.phone ?? undefined,
        location: profileRow.location ?? undefined,
        photoUrl: profileRow.photoUrl ?? undefined,
      }
    : null;

  const pdf = await pdfService.generatePdf(
    version.content as Record<string, unknown>,
    templateKey,
    profile
  );

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="resume-${versionId.slice(0, 8)}.pdf"`);
  res.send(pdf);
});

// Public export (active version only)
router.get('/export', async (req: Request, res: Response) => {
  const versionId = req.query.versionId as string | undefined;
  const templateParam = req.query.template as string | undefined;
  const settings = await prisma.publicSettings.findUnique({ where: { id: 'default' } });

  let version;
  if (versionId) {
    version = await prisma.resumeVersion.findUnique({ where: { id: versionId } });
  } else {
    if (settings?.activeResumeVersionId) {
      version = await prisma.resumeVersion.findUnique({
        where: { id: settings.activeResumeVersionId },
      });
    }
    if (!version) {
      version = await prisma.resumeVersion.findFirst({ orderBy: { createdAt: 'desc' } });
    }
  }

  if (!version) {
    sendError(res, 'NOT_FOUND', 'No resume version found', 404);
    return;
  }

  const templateKey = templateParam ?? settings?.activeTemplateKey ?? 'gradient';

  const profileRow = await prisma.profile.findFirst();
  const profile = profileRow
    ? {
        fullName: profileRow.fullName,
        title: profileRow.title,
        email: profileRow.email ?? undefined,
        phone: profileRow.phone ?? undefined,
        location: profileRow.location ?? undefined,
        photoUrl: profileRow.photoUrl ?? undefined,
      }
    : null;

  const pdf = await pdfService.generatePdf(
    version.content as Record<string, unknown>,
    templateKey,
    profile
  );

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="resume.pdf"');
  res.send(pdf);
});

export default router;
