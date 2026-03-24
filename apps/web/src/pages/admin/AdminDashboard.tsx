import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { FaSync, FaEnvelope, FaEnvelopeOpen } from 'react-icons/fa';

interface Stats {
  experience: number;
  projects: number;
  skills: number;
  skillGroups: number;
  certifications: number;
  messages: number;
  unreadMessages: number;
  resumeVersions: number;
}

const quickLinks = [
  { to: '/admin/profile?tab=profile', label: 'Profile', desc: 'Manage profile and contact info', statKey: 'profile' as const, icon: 'profile' },
  { to: '/admin/profile?tab=experience', label: 'Experience', desc: 'Edit work experience', statKey: 'experience' as const, icon: 'briefcase' },
  { to: '/admin/profile?tab=projects', label: 'Projects', desc: 'Manage portfolio projects', statKey: 'projects' as const, icon: 'folder' },
  { to: '/admin/profile?tab=skills', label: 'Skills', desc: 'Update skills and competencies', statKey: 'skills' as const, icon: 'skills' },
  { to: '/admin/profile?tab=certifications', label: 'Certifications', desc: 'Add certifications', statKey: 'certifications' as const, icon: 'cert' },
  { to: '/admin/resumes', label: 'Resumes', desc: 'Build versions and choose template', statKey: 'resumeVersions' as const, icon: 'resume' },
  { to: '/admin/cms', label: 'Website CMS', desc: 'Edit service cards and education', statKey: 'profile' as const, icon: 'cms' },
];

const iconSvg = (icon: string, className = 'h-8 w-8') => {
  switch (icon) {
    case 'profile':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case 'folder':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
      );
    case 'skills':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      );
    case 'cert':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
        </svg>
      );
    case 'resume':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    case 'mail':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case 'cms':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
        </svg>
      );
    default:
      return null;
  }
};

function DonutChart({ stats }: { stats: Stats | null }) {
  const data = [
    { label: 'Experience', value: stats?.experience ?? 0, color: '#4c1a88' },
    { label: 'Projects', value: stats?.projects ?? 0, color: '#6b2d8a' },
    { label: 'Skills', value: stats?.skills ?? 0, color: '#8b3db8' },
    { label: 'Certs', value: stats?.certifications ?? 0, color: '#a84db8' },
    { label: 'Resumes', value: stats?.resumeVersions ?? 0, color: '#c3205d' },
  ];
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let offset = 0;
  const size = 140;
  const stroke = 24;
  const r = (size - stroke) / 2;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {data.map((d) => {
          const pct = (d.value / total) * 100;
          const dashArray = (pct / 100) * 2 * Math.PI * r;
          const dashOffset = -offset * (2 * Math.PI * r);
          offset += pct / 100;
          return (
            <circle
              key={d.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={stroke}
              strokeDasharray={`${dashArray} ${2 * Math.PI * r}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          );
        })}
        <circle cx={size / 2} cy={size / 2} r={r - stroke / 2} fill="white" className="dark:fill-slate-800" />
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">{total}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">total items</p>
      </div>
    </div>
  );
}

function VerticalBarChart({ stats }: { stats: Stats | null }) {
  const data = [
    { label: 'Exp', value: stats?.experience ?? 0, color: '#4c1a88' },
    { label: 'Projects', value: stats?.projects ?? 0, color: '#6b2d8a' },
    { label: 'Skills', value: stats?.skills ?? 0, color: '#8b3db8' },
    { label: 'Certs', value: stats?.certifications ?? 0, color: '#a84db8' },
    { label: 'Resume', value: stats?.resumeVersions ?? 0, color: '#c3205d' },
  ];
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex h-32 items-end justify-between gap-2">
      {data.map((item) => (
        <div key={item.label} className="flex flex-1 flex-col items-center gap-1">
          <div className="relative w-full flex-1 overflow-hidden rounded-t bg-slate-200 dark:bg-slate-600">
            <div
              className="absolute bottom-0 left-0 right-0 rounded-t transition-all duration-700"
              style={{
                height: `${(item.value / max) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{item.label}</span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function CompletionGauge({ stats }: { stats: Stats | null }) {
  const items = [
    stats?.experience ? 1 : 0,
    stats?.projects ? 1 : 0,
    stats?.skills ? 1 : 0,
    stats?.certifications ? 1 : 0,
    stats?.resumeVersions ? 1 : 0,
  ];
  const score = Math.round((items.reduce((a, b) => a + b, 0) / 5) * 100);
  const r = 50;
  const circumference = 2 * Math.PI * r;
  const dash = (score / 100) * circumference;

  return (
    <div className="relative flex h-36 items-center justify-center">
      <svg width={120} height={120} className="-rotate-90">
        <circle cx={60} cy={60} r={r} fill="none" stroke="#e2e8f0" strokeWidth={10} className="dark:stroke-slate-600" />
        <circle
          cx={60}
          cy={60}
          r={r}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4c1a88" />
            <stop offset="100%" stopColor="#c3205d" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-800 dark:text-slate-200">{score}%</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">complete</span>
      </div>
    </div>
  );
}

function getStatDisplay(stats: Stats | null, key: string): string {
  if (!stats) return '—';
  if (key === 'profile') return '✓';
  const val = (stats as unknown as Record<string, number>)[key];
  return typeof val === 'number' ? String(val) : '—';
}

function getDynamicMax(value: number, category: string): number {
  // Calculate dynamic max based on value with some padding
  if (value === 0) {
    // Default maxes for empty categories
    const defaults: Record<string, number> = {
      Experience: 10,
      Projects: 20,
      Skills: 50,
      Certifications: 10,
      'Resume versions': 10,
    };
    return defaults[category] || 10;
  }
  // Return value * 1.5 rounded up to nearest 5 or 10
  const calculated = Math.ceil(value * 1.5);
  if (calculated <= 10) return 10;
  if (calculated <= 20) return 20;
  if (calculated <= 50) return 50;
  return Math.ceil(calculated / 10) * 10;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);
    
    try {
      const response = await api.get<Stats>('/api/admin/stats');
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleRefresh = () => {
    loadStats(true);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-slate-500 dark:text-slate-400">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome header with refresh */}
      <div className="flex items-start justify-between">
        <div className="rounded-2xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-pink p-8 text-white shadow-lg flex-1">
          <h1 className="font-display text-3xl font-bold">Welcome back</h1>
          <p className="mt-1 text-white/90">
            Manage your portfolio, resume, and site content from here.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="ml-4 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
          title="Refresh dashboard"
        >
          <FaSync className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-2xl font-bold text-primary-600">{stats?.experience ?? '—'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Experience</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-2xl font-bold text-primary-600">{stats?.projects ?? '—'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Projects</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-2xl font-bold text-primary-600">{stats?.skills ?? '—'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Skills</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-2xl font-bold text-primary-600">{stats?.resumeVersions ?? '—'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Resume versions</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2">
            {stats?.unreadMessages ? (
              <FaEnvelope className="text-red-500" />
            ) : (
              <FaEnvelopeOpen className="text-slate-400" />
            )}
            <p className="text-2xl font-bold text-primary-600">{stats?.messages ?? '—'}</p>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Messages {stats?.unreadMessages ? `(${stats.unreadMessages} unread)` : ''}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-2xl font-bold text-primary-600">{stats?.certifications ?? '—'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Certifications</p>
        </div>
      </div>

      {/* Charts */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">Portfolio overview</h2>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Content distribution - bar chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-4 font-medium text-slate-700 dark:text-slate-300">Content distribution</h3>
            <div className="space-y-4">
              {[
                { label: 'Experience', value: stats?.experience ?? 0 },
                { label: 'Projects', value: stats?.projects ?? 0 },
                { label: 'Skills', value: stats?.skills ?? 0 },
                { label: 'Certifications', value: stats?.certifications ?? 0 },
                { label: 'Resume versions', value: stats?.resumeVersions ?? 0 },
              ].map((item) => {
                const max = getDynamicMax(item.value, item.label);
                return (
                  <div key={item.label} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{item.value}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-pink transition-all duration-700"
                        style={{ width: `${max > 0 ? Math.min((item.value / max) * 100, 100) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Donut chart - portfolio mix */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-4 font-medium text-slate-700 dark:text-slate-300">Portfolio mix</h3>
            <DonutChart stats={stats} />
            <div className="mt-4 flex flex-wrap gap-3">
              {[
                { label: 'Experience', color: '#4c1a88' },
                { label: 'Projects', color: '#6b2d8a' },
                { label: 'Skills', color: '#8b3db8' },
                { label: 'Certs', color: '#a84db8' },
                { label: 'Resumes', color: '#c3205d' },
              ].map(({ label, color }) => (
                <span key={label} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Content comparison chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-4 font-medium text-slate-700 dark:text-slate-300">Content comparison</h3>
            <div className="space-y-4">
              {[
                { label: 'Skills', value: stats?.skills ?? 0 },
                { label: 'Projects', value: stats?.projects ?? 0 },
                { label: 'Experience', value: stats?.experience ?? 0 },
                { label: 'Certifications', value: stats?.certifications ?? 0 },
              ].map((item) => {
                const max = getDynamicMax(item.value, item.label);
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{item.value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-accent-pink to-primary-600 transition-all duration-700"
                        style={{ width: `${max > 0 ? Math.min((item.value / max) * 100, 100) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Second row - more charts */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Vertical bar chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-4 font-medium text-slate-700 dark:text-slate-300">Content overview</h3>
            <VerticalBarChart stats={stats} />
          </div>

          {/* Completion gauge */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-4 font-medium text-slate-700 dark:text-slate-300">Portfolio completeness</h3>
            <CompletionGauge stats={stats} />
          </div>

          {/* Stacked bar - total items */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-4 font-medium text-slate-700 dark:text-slate-300">Item breakdown</h3>
            <div className="space-y-3">
              {[
                { label: 'Skills', value: stats?.skills ?? 0, color: '#8b3db8' },
                { label: 'Projects', value: stats?.projects ?? 0, color: '#6b2d8a' },
                { label: 'Experience', value: stats?.experience ?? 0, color: '#4c1a88' },
                { label: 'Certifications', value: stats?.certifications ?? 0, color: '#a84db8' },
                { label: 'Resumes', value: stats?.resumeVersions ?? 0, color: '#c3205d' },
              ].map((item) => {
                const total = (stats?.experience ?? 0) + (stats?.projects ?? 0) + (stats?.skills ?? 0) + (stats?.certifications ?? 0) + (stats?.resumeVersions ?? 0) || 1;
                const pct = total > 0 ? (item.value / total) * 100 : 0;
                return (
                  <div key={item.label} className="flex items-center gap-3">
                    <span className="w-16 text-xs text-slate-600 dark:text-slate-400">{item.label}</span>
                    <div className="flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
                      <div
                        className="h-4 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                    <span className="w-8 text-right text-xs font-medium">{item.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick links with data */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">Quick links</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-primary-500 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:hover:border-primary-500"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-pink text-white transition group-hover:scale-105">
                {iconSvg(card.icon)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 group-hover:text-primary-600 dark:text-slate-100">
                    {card.label}
                  </h3>
                  <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-primary-600 to-accent-pink px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                    {getStatDisplay(stats, card.statKey)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{card.desc}</p>
                <span className="mt-2 inline-block text-sm font-medium text-primary-600 transition group-hover:text-primary-700">
                  Open →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
