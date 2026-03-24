import { z } from 'zod';

export const resumeBulletSchema = z.object({
  text: z.string().min(1),
  metric: z.string().optional(),
});

export const resumeExperienceSchema = z.object({
  id: z.string(),
  company: z.string().min(1),
  role: z.string().min(1),
  period: z.string().min(1),
  bullets: z.array(resumeBulletSchema),
});

export const resumeSkillGroupSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  items: z.array(z.string()),
});

export const resumeEducationSchema = z.object({
  degree: z.string().min(1),
  institution: z.string().min(1),
  year: z.string().optional(),
});

export const resumeCertificationSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  issuer: z.string().min(1),
  date: z.string().optional(),
  url: z.string().url().optional().or(z.literal('')),
});

export const resumeSchema = z.object({
  summary: z.string(),
  experience: z.array(resumeExperienceSchema),
  skills: z.array(resumeSkillGroupSchema),
  education: z.array(resumeEducationSchema),
  certifications: z.array(resumeCertificationSchema),
});

export type ResumeSchemaInput = z.infer<typeof resumeSchema>;
