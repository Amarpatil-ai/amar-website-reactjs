// Vercel serverless function wrapper for Express API
import express from 'express';
import cors from 'cors';
import { errorHandler } from '../apps/api/src/middleware/errorHandler';
import authRoutes from '../apps/api/src/routes/auth';
import publicRoutes from '../apps/api/src/routes/public';
import profileRoutes from '../apps/api/src/routes/profile';
import experienceRoutes from '../apps/api/src/routes/experience';
import projectsRoutes from '../apps/api/src/routes/projects';
import timesheetsRoutes from '../apps/api/src/routes/timesheets';
import skillsRoutes from '../apps/api/src/routes/skills';
import certificationsRoutes from '../apps/api/src/routes/certifications';
import messagesRoutes from '../apps/api/src/routes/messages';
import resumeRoutes from '../apps/api/src/routes/resume';
import statsRoutes from '../apps/api/src/routes/stats';
import cmsRoutes from '../apps/api/src/routes/cms';
import fitnessRoutes from '../apps/api/src/routes/fitness';
import blogsRoutes from '../apps/api/src/routes/blogs';
import expensesRoutes from '../apps/api/src/routes/expenses';
import uploadRoutes from '../apps/api/src/routes/upload';

const app = express();

// Get CORS origin from environment
// In Vercel, use the deployment URL or set CORS_ORIGIN env var
const getCorsOrigin = () => {
  if (process.env.CORS_ORIGIN) return process.env.CORS_ORIGIN;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return '*';
};

app.use(cors({ 
  origin: getCorsOrigin() === '*' ? true : getCorsOrigin(), 
  credentials: true 
}));
app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin/profile', profileRoutes);
app.use('/api/admin/experience', experienceRoutes);
app.use('/api/admin/projects', projectsRoutes);
app.use('/api/admin/timesheets', timesheetsRoutes);
app.use('/api/admin/skills', skillsRoutes);
app.use('/api/admin/certifications', certificationsRoutes);
app.use('/api/admin/messages', messagesRoutes);
app.use('/api/admin/stats', statsRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/admin/cms', cmsRoutes);
app.use('/api/admin/fitness', fitnessRoutes);
app.use('/api/admin/blogs', blogsRoutes);
app.use('/api/admin/expenses', expensesRoutes);
app.use('/api/upload', uploadRoutes);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use(errorHandler);

// Export as Vercel serverless function
// Vercel will automatically handle Express apps
export default app;
