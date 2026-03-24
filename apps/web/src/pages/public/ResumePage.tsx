import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { ResumeView } from '../../components/resume';
import type { ResumeSchema } from '@pm-portfolio/shared';

const API_URL = import.meta.env.VITE_API_URL || '';

export function ResumePage() {
  const [resume, setResume] = useState<{ content: ResumeSchema; templateKey: string } | null>(null);
  const [profile, setProfile] = useState<{ fullName?: string; title?: string; email?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ content: ResumeSchema; templateKey: string }>('/api/public/resume'),
      api.get<{ fullName?: string; title?: string; email?: string }>('/api/public/profile'),
    ])
      .then(([rRes, rProf]) => {
        if (rRes.success && rRes.data) setResume(rRes.data);
        else setError('No active resume configured');
        if (rProf.success && rProf.data) setProfile(rProf.data);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-transparent">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent-pink border-t-transparent" />
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="min-h-[60vh] bg-transparent px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-slate-400">{error}</p>
          <Link to="/" className="mt-4 inline-block text-accent-pink hover:underline">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="text-primary-700 hover:underline">
            ← Back to Home
          </Link>
          <a
            href={`${API_URL}/api/resume/export`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-gradient-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Download PDF
          </a>
        </div>
        <ResumeView data={resume.content} templateKey={resume.templateKey} profile={profile} />
      </div>
    </div>
  );
}
