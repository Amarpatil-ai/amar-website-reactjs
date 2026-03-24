import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth';
import publicRoutes from './routes/public';
import profileRoutes from './routes/profile';
import experienceRoutes from './routes/experience';
import projectsRoutes from './routes/projects';
import skillsRoutes from './routes/skills';
import certificationsRoutes from './routes/certifications';
import messagesRoutes from './routes/messages';
import resumeRoutes from './routes/resume';
import statsRoutes from './routes/stats';
import cmsRoutes from './routes/cms';
import fitnessRoutes from './routes/fitness';
import uploadRoutes from './routes/upload';
import expensesRoutes from './routes/expenses';
import blogsRoutes from './routes/blogs';

const app = express();

app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin/profile', profileRoutes);
app.use('/api/admin/experience', experienceRoutes);
app.use('/api/admin/projects', projectsRoutes);
app.use('/api/admin/skills', skillsRoutes);
app.use('/api/admin/certifications', certificationsRoutes);
app.use('/api/admin/messages', messagesRoutes);
app.use('/api/admin/stats', statsRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/admin/cms', cmsRoutes);
app.use('/api/admin/fitness', fitnessRoutes);
app.use('/api/admin/upload', uploadRoutes);
app.use('/api/admin/expenses', expensesRoutes);
app.use('/api/admin/blogs', blogsRoutes);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port}`);
});
