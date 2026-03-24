import type { ResumeSchema } from '@pm-portfolio/shared';

interface Props {
  data: ResumeSchema;
  profile?: { fullName?: string; title?: string; email?: string } | null;
}

export function MinimalTemplate({ data, profile }: Props) {
  return (
    <div className="resume-minimal max-w-3xl bg-white p-8 text-slate-900 print:p-6" style={{ fontFamily: 'Arial, sans-serif', fontSize: '11px' }}>
      <header className="text-center">
        <h1 className="text-xl font-bold">{profile?.fullName ?? 'Your Name'}</h1>
        <p className="text-sm text-slate-600">{profile?.title ?? 'Project Manager'}</p>
        {profile?.email && <p className="text-xs">{profile.email}</p>}
      </header>

      <p className="mt-4 text-justify leading-relaxed">{data.summary}</p>

      <h2 className="mt-6 border-b border-slate-900 pb-1 text-xs font-bold uppercase">
        Professional Experience
      </h2>
      {data.experience?.map((exp) => (
        <div key={exp.id} className="mt-3">
          <div className="flex justify-between">
            <strong>{exp.role}</strong>
            <span>{exp.period}</span>
          </div>
          <p className="text-slate-600">{exp.company}</p>
          <ul className="mt-1 ml-4 list-disc">
            {exp.bullets?.map((b, i) => (
              <li key={i}>
                {b.text}
                {b.metric && ` (${b.metric})`}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <h2 className="mt-6 border-b border-slate-900 pb-1 text-xs font-bold uppercase">Skills</h2>
      <p className="mt-2">
        {data.skills?.flatMap((g) => g.items)?.join(' • ') ?? ''}
      </p>

      <h2 className="mt-6 border-b border-slate-900 pb-1 text-xs font-bold uppercase">Education</h2>
      {data.education?.map((e, i) => (
        <p key={i}>
          {e.degree}, {e.institution}
          {e.year && `, ${e.year}`}
        </p>
      ))}

      <h2 className="mt-6 border-b border-slate-900 pb-1 text-xs font-bold uppercase">
        Certifications
      </h2>
      <p className="mt-2">
        {data.certifications?.map((c) => `${c.name} (${c.issuer})`).join(' • ')}
      </p>
    </div>
  );
}
