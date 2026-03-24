import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { sendSuccess } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: Request, res: Response) => {
  const [experienceCount, projectsCount, skillsCount, certsCount, messagesCount, unreadMessagesCount, resumeVersionsCount] =
    await Promise.all([
      prisma.experience.count(),
      prisma.project.count(),
      prisma.skill.count(),
      prisma.certification.count(),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { read: false } }),
      prisma.resumeVersion.count(),
    ]);

  const skillGroups = await prisma.skill.groupBy({
    by: ['group'],
    _count: { id: true },
  });

  sendSuccess(res, {
    experience: experienceCount,
    projects: projectsCount,
    skills: skillsCount,
    skillGroups: skillGroups.length,
    certifications: certsCount,
    messages: messagesCount,
    unreadMessages: unreadMessagesCount,
    resumeVersions: resumeVersionsCount,
  });
});

export default router;
