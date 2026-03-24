import { useEffect, useState } from 'react';
import type { ResumeSchema } from '@pm-portfolio/shared';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { ResumeView } from '../resume';
import { PdfGenerationModal } from './PdfGenerationModal';

interface ResumeVersion {
  id: string;
  content: ResumeSchema;
  createdAt: string;
}

interface Template {
  key: string;
  displayName: string;
}

interface Settings {
  activeResumeVersionId: string | null;
  activeTemplateKey: string | null;
}

const defaultResume: ResumeSchema = {
  summary: 'Professional Project Manager with 7+ years of experience delivering cross-functional projects. Expert in Agile methodologies, stakeholder management, and team leadership. Update this summary in the editor.',
  experience: [
    {
      id: 'sample-1',
      company: 'Company Name',
      role: 'Project Manager',
      period: 'YYYY – Present',
      bullets: [{ text: 'Add your key achievement or responsibility', metric: 'metric' }],
    },
  ],
  skills: [
    { id: 'sample-1', name: 'Group Name', items: ['Skill 1', 'Skill 2', 'Skill 3'] },
  ],
  education: [
    { degree: 'Degree', institution: 'Institution Name', year: 'YYYY' },
  ],
  certifications: [
    { id: 'sample-1', name: 'Certification', issuer: 'Issuer', date: 'YYYY' },
  ],
};

export function ResumeBuilderSection() {
  const toast = useToast();
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [content, setContent] = useState<ResumeSchema>(defaultResume);
  const [previewTemplate, setPreviewTemplate] = useState('gradient');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [pdfStatus, setPdfStatus] = useState('Preparing resume data...');
  const [profile, setProfile] = useState<{
    fullName?: string;
    title?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedIn?: string;
    photoUrl?: string | null;
  } | null>(null);

  const handleDownloadPdf = async (versionId: string) => {
    setDownloadingId(versionId);
    setPdfProgress(0);
    setPdfStatus('Preparing resume data...');
    try {
      // Use the template currently selected in the preview (selected design)
      const templateKey = previewTemplate;
      await api.downloadPdf(versionId, templateKey, (progress, status) => {
        setPdfProgress(progress);
        setPdfStatus(status);
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to download PDF');
    } finally {
      setTimeout(() => {
        setDownloadingId(null);
        setPdfProgress(0);
      }, 500);
    }
  };

  const handleDownloadPreviewPdf = async () => {
    setDownloadingId('preview');
    setPdfProgress(0);
    setPdfStatus('Preparing resume data...');
    try {
      await api.downloadPreviewPdf(content, previewTemplate, (progress, status) => {
        setPdfProgress(progress);
        setPdfStatus(status);
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to download PDF');
    } finally {
      // Small delay before closing modal to show completion
      setTimeout(() => {
        setDownloadingId(null);
        setPdfProgress(0);
      }, 500);
    }
  };
  const load = () => {
    Promise.all([
      api.get<ResumeVersion[]>('/api/resume/versions'),
      api.get<Template[]>('/api/resume/templates'),
      api.get<Settings>('/api/resume/settings'),
      api.get<{ fullName?: string; title?: string; email?: string; phone?: string; location?: string; linkedIn?: string; photoUrl?: string | null }>('/api/admin/profile'),
    ])
      .then(([rV, rT, rS, rP]) => {
        if (rV.success && rV.data) setVersions(rV.data);
        if (rT.success && rT.data) setTemplates(rT.data);
        if (rS.success && rS.data) setSettings(rS.data);
        if (rP.success && rP.data) setProfile(rP.data);
        const latest = rV.success && rV.data?.[0];
        if (latest && latest.content) setContent(latest.content as ResumeSchema);
        else setContent(defaultResume);
        const activeKey = rS.success && rS.data?.activeTemplateKey;
        if (activeKey) setPreviewTemplate(activeKey);
        else setPreviewTemplate('gradient');
      })
      .catch((e) => {
        console.error(e);
        toast.error(e instanceof Error ? e.message : 'Failed to load resume data');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveNewVersion = async () => {
    setSaving(true);
    try {
      const res = await api.post<{ unchanged?: boolean }>('/api/resume/versions', { content });
      if (res.data?.unchanged) {
        toast.info('No changes – this content already exists as a saved version.');
      } else {
        toast.success('Resume version saved successfully');
        load();
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleSetActive = async (versionId: string) => {
    try {
      await api.put('/api/resume/settings', {
        activeResumeVersionId: versionId,
        activeTemplateKey: settings?.activeTemplateKey ?? previewTemplate,
      });
      toast.success('Active resume updated');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to set active');
    }
  };

  const handleSetActiveTemplate = async (templateKey: string) => {
    try {
      await api.put('/api/resume/settings', {
        activeResumeVersionId: settings?.activeResumeVersionId,
        activeTemplateKey: templateKey,
      });
      setPreviewTemplate(templateKey);
      toast.success('Active template updated');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to set template');
    }
  };

  const addExperience = () => {
    setContent((c) => ({
      ...c,
      experience: [
        ...(c.experience ?? []),
        { id: crypto.randomUUID(), company: '', role: '', period: '', bullets: [] },
      ],
    }));
  };

  const addBullet = (expIndex: number) => {
    setContent((c) => {
      const exp = [...(c.experience ?? [])];
      exp[expIndex] = {
        ...exp[expIndex],
        bullets: [...(exp[expIndex].bullets ?? []), { text: '', metric: '' }],
      };
      return { ...c, experience: exp };
    });
  };

  const addSkillGroup = () => {
    setContent((c) => ({
      ...c,
      skills: [...(c.skills ?? []), { id: crypto.randomUUID(), name: '', items: [] }],
    }));
  };

  const addEducation = () => {
    setContent((c) => ({
      ...c,
      education: [...(c.education ?? []), { degree: '', institution: '', year: '' }],
    }));
  };

  const addCertification = () => {
    setContent((c) => ({
      ...c,
      certifications: [
        ...(c.certifications ?? []),
        { id: crypto.randomUUID(), name: '', issuer: '', date: '' },
      ],
    }));
  };

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <PdfGenerationModal
        isOpen={!!downloadingId}
        progress={pdfProgress}
        status={pdfStatus}
      />
      <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-800/50">
        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Active template (shown on public resume)</p>
        <div className="flex flex-wrap gap-2">
          {templates.map((t) => (
            <button
              key={t.key}
              onClick={() => handleSetActiveTemplate(t.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                (settings?.activeTemplateKey ?? 'gradient') === t.key
                  ? 'bg-gradient-accent text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
              }`}
            >
              {t.displayName}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Summary</label>
            <textarea
              value={content.summary}
              onChange={(e) => setContent((c) => ({ ...c, summary: e.target.value }))}
              rows={4}
              className="mt-1 w-full rounded border px-3 py-2 dark:bg-slate-700"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">Experience</label>
              <button
                onClick={addExperience}
                className="text-sm text-primary-600 hover:underline"
              >
                + Add
              </button>
            </div>
            <div className="mt-2 space-y-3">
              {content.experience?.map((exp, i) => (
                <div key={exp.id} className="rounded border p-3 dark:border-slate-600">
                  <input
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => {
                      const ex = [...(content.experience ?? [])];
                      ex[i] = { ...ex[i], company: e.target.value };
                      setContent((c) => ({ ...c, experience: ex }));
                    }}
                    className="mb-2 w-full rounded border px-2 py-1 text-sm dark:bg-slate-700"
                  />
                  <input
                    placeholder="Role"
                    value={exp.role}
                    onChange={(e) => {
                      const ex = [...(content.experience ?? [])];
                      ex[i] = { ...ex[i], role: e.target.value };
                      setContent((c) => ({ ...c, experience: ex }));
                    }}
                    className="mb-2 w-full rounded border px-2 py-1 text-sm dark:bg-slate-700"
                  />
                  <input
                    placeholder="Period"
                    value={exp.period}
                    onChange={(e) => {
                      const ex = [...(content.experience ?? [])];
                      ex[i] = { ...ex[i], period: e.target.value };
                      setContent((c) => ({ ...c, experience: ex }));
                    }}
                    className="mb-2 w-full rounded border px-2 py-1 text-sm dark:bg-slate-700"
                  />
                  {(exp.bullets ?? []).map((b, j) => (
                    <div key={j} className="mb-2 flex gap-1">
                      <input
                        placeholder="Bullet"
                        value={b.text}
                        onChange={(e) => {
                          const ex = [...(content.experience ?? [])];
                          const bullets = [...(ex[i].bullets ?? [])];
                          bullets[j] = { ...bullets[j], text: e.target.value };
                          ex[i] = { ...ex[i], bullets };
                          setContent((c) => ({ ...c, experience: ex }));
                        }}
                        className="flex-1 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                      />
                      <input
                        placeholder="Metric"
                        value={b.metric ?? ''}
                        onChange={(e) => {
                          const ex = [...(content.experience ?? [])];
                          const bullets = [...(ex[i].bullets ?? [])];
                          bullets[j] = { ...bullets[j], metric: e.target.value };
                          ex[i] = { ...ex[i], bullets };
                          setContent((c) => ({ ...c, experience: ex }));
                        }}
                        className="w-24 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                      />
                    </div>
                  ))}
                  <button
                    onClick={() => addBullet(i)}
                    className="text-xs text-primary-600 hover:underline"
                  >
                    + Bullet
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">Skills</label>
              <button onClick={addSkillGroup} className="text-sm text-primary-600 hover:underline">
                + Group
              </button>
            </div>
            {content.skills?.map((sg, i) => (
              <div key={sg.id} className="mt-2 flex gap-2">
                <input
                  placeholder="Group name"
                  value={sg.name}
                  onChange={(e) => {
                    const sk = [...(content.skills ?? [])];
                    sk[i] = { ...sk[i], name: e.target.value };
                    setContent((c) => ({ ...c, skills: sk }));
                  }}
                  className="w-32 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                />
                <input
                  placeholder="Item1, Item2"
                  value={sg.items?.join(', ')}
                  onChange={(e) => {
                    const sk = [...(content.skills ?? [])];
                    sk[i] = { ...sk[i], items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) };
                    setContent((c) => ({ ...c, skills: sk }));
                  }}
                  className="flex-1 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                />
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">Education</label>
              <button onClick={addEducation} className="text-sm text-primary-600 hover:underline">
                + Add
              </button>
            </div>
            {content.education?.map((e, i) => (
              <div key={i} className="mt-2 flex gap-2">
                <input
                  placeholder="Degree"
                  value={e.degree}
                  onChange={(ev) => {
                    const ed = [...(content.education ?? [])];
                    ed[i] = { ...ed[i], degree: ev.target.value };
                    setContent((c) => ({ ...c, education: ed }));
                  }}
                  className="rounded border px-2 py-1 text-sm dark:bg-slate-700"
                />
                <input
                  placeholder="Institution"
                  value={e.institution}
                  onChange={(ev) => {
                    const ed = [...(content.education ?? [])];
                    ed[i] = { ...ed[i], institution: ev.target.value };
                    setContent((c) => ({ ...c, education: ed }));
                  }}
                  className="flex-1 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                />
                <input
                  placeholder="Year"
                  value={e.year ?? ''}
                  onChange={(ev) => {
                    const ed = [...(content.education ?? [])];
                    ed[i] = { ...ed[i], year: ev.target.value };
                    setContent((c) => ({ ...c, education: ed }));
                  }}
                  className="w-20 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                />
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">Certifications</label>
              <button onClick={addCertification} className="text-sm text-primary-600 hover:underline">
                + Add
              </button>
            </div>
            {content.certifications?.map((cert, i) => (
              <div key={cert.id} className="mt-2 flex gap-2">
                <input
                  placeholder="Name"
                  value={cert.name}
                  onChange={(e) => {
                    const ct = [...(content.certifications ?? [])];
                    ct[i] = { ...ct[i], name: e.target.value };
                    setContent((c) => ({ ...c, certifications: ct }));
                  }}
                  className="w-32 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                />
                <input
                  placeholder="Issuer"
                  value={cert.issuer}
                  onChange={(e) => {
                    const ct = [...(content.certifications ?? [])];
                    ct[i] = { ...ct[i], issuer: e.target.value };
                    setContent((c) => ({ ...c, certifications: ct }));
                  }}
                  className="flex-1 rounded border px-2 py-1 text-sm dark:bg-slate-700"
                />
              </div>
            ))}
          </div>

          <button
            onClick={handleSaveNewVersion}
            disabled={saving}
            className="rounded-lg bg-primary-600 px-4 py-2 font-medium text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save New Version'}
          </button>
        </div>

        <div>
          {/* ── Template Picker + Download ── */}
          <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Preview — click a template to compare
              </p>
              <button
                type="button"
                onClick={handleDownloadPreviewPdf}
                disabled={!!downloadingId}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-50"
              >
                {downloadingId === 'preview' ? (
                  <>
                    <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Downloading…
                  </>
                ) : (
                  <>
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download PDF
                  </>
                )}
              </button>
            </div>

            {/* Template swatches */}
            <div className="grid grid-cols-5 gap-2">
              {[
                { key: 'gradient',    label: 'Gradient',   accent: 'from-violet-600 to-pink-500' },
                { key: 'sidebardark', label: 'Dark',        accent: 'from-slate-800 to-blue-900' },
                { key: 'modern',      label: 'Modern',      accent: 'from-cyan-500 to-teal-600' },
                { key: 'executive',   label: 'Executive',   accent: 'from-yellow-700 to-yellow-900' },
                { key: 'minimal',     label: 'Minimal',     accent: 'from-slate-400 to-slate-600' },
              ].map((t) => {
                const isActive = previewTemplate === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setPreviewTemplate(t.key)}
                    title={`Preview ${t.label} template`}
                    className={`group relative flex flex-col items-center gap-1.5 rounded-lg border-2 p-2 transition ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-transparent bg-white hover:border-slate-300 dark:bg-slate-700 dark:hover:border-slate-500'
                    }`}
                  >
                    {/* Mini template thumbnail */}
                    <div className={`h-10 w-full overflow-hidden rounded bg-gradient-to-br ${t.accent} relative`}>
                      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-1">
                        <div className="h-0.5 w-3/4 rounded-full bg-white/40" />
                        <div className="h-0.5 w-1/2 rounded-full bg-white/30" />
                        <div className="h-0.5 w-2/3 rounded-full bg-white/20" />
                      </div>
                      {isActive && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <span className={`text-[10px] font-semibold leading-none ${isActive ? 'text-primary-700 dark:text-primary-300' : 'text-slate-500 dark:text-slate-400'}`}>
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
              Selected template is used for both preview and PDF download.
            </p>
          </div>

          {/* Live preview */}
          <div className="rounded-xl border-2 border-slate-200 bg-slate-100 p-4 dark:border-slate-600 dark:bg-slate-900">
            <div className="mx-auto max-w-4xl overflow-hidden rounded-lg bg-white shadow-lg">
              <ResumeView data={content} templateKey={previewTemplate} profile={profile} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-800/50">
        <h3 className="mb-3 font-medium">Saved resumes</h3>
        {versions.length === 0 ? (
          <p className="text-sm text-slate-500">No saved versions yet. Use &quot;Save New Version&quot; to add one.</p>
        ) : (
          <ul className="space-y-2">
            {versions.map((v) => (
              <li
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-600 dark:bg-slate-800"
              >
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  {new Date(v.createdAt).toLocaleString()}
                  {settings?.activeResumeVersionId === v.id && (
                    <span className="ml-2 rounded bg-primary-100 px-1.5 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">
                      Active
                    </span>
                  )}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(v.id)}
                    disabled={!!downloadingId}
                    className="inline-flex items-center gap-1 rounded bg-primary-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
                  >
                    {downloadingId === v.id ? (
                      <>Downloading…</>
                    ) : (
                      <>
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download PDF
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleSetActive(v.id)}
                    disabled={settings?.activeResumeVersionId === v.id}
                    className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Set Active
                  </button>
                  <button
                    onClick={() => setContent(v.content)}
                    className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Load
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      </div>
    </>
  );
}
