import type { ResumeSchema } from '@pm-portfolio/shared';

interface Props {
  data: ResumeSchema;
  profile?: { fullName?: string; title?: string; email?: string } | null;
}

export function ExecutiveTemplate({ data, profile }: Props) {
  return (
    <div
      className="resume-executive max-w-3xl bg-white p-10 text-slate-800 print:p-8"
      style={{ fontFamily: 'Georgia, serif' }}
    >
      <header className="text-center">
        <h1 className="text-3xl font-bold text-slate-900">{profile?.fullName ?? 'Your Name'}</h1>
        <p className="mt-1 text-lg italic text-slate-600">{profile?.title ?? 'Senior PM'}</p>
        {profile?.email && <p className="mt-1 text-sm">{profile.email}</p>}
      </header>

      <div className="my-8 border-t-2 border-slate-900" />

      <p className="text-justify leading-relaxed">{data.summary}</p>

      <h2 className="mt-8 text-lg font-bold uppercase tracking-widest text-slate-900">
        Executive Experience
      </h2>
      <div className="mt-4 space-y-6">
        {data.experience?.map((exp) => (
          <div key={exp.id}>
            <div className="flex justify-between">
              <h3 className="font-bold">{exp.role}</h3>
              <span className="italic">{exp.period}</span>
            </div>
            <p className="italic text-slate-600">{exp.company}</p>
            <ul className="mt-2 space-y-1">
              {exp.bullets?.map((b, i) => (
                <li key={i}>
                  — {b.text}
                  {b.metric && <span className="font-semibold"> ({b.metric})</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-lg font-bold uppercase tracking-widest text-slate-900">
        Core Competencies
      </h2>
      <div className="mt-4 space-y-2">
        {data.skills?.map((g) => (
          <p key={g.id}>
            <span className="font-bold">{g.name}:</span> {g.items.join(', ')}
          </p>
        ))}
      </div>

      <h2 className="mt-8 text-lg font-bold uppercase tracking-widest text-slate-900">
        Education & Credentials
      </h2>
      <div className="mt-4 space-y-1">
        {data.education?.map((e, i) => (
          <p key={i}>
            {e.degree}, {e.institution}
            {e.year && ` — ${e.year}`}
          </p>
        ))}
        <p className="mt-2">
          <span className="font-bold">Certifications:</span>{' '}
          {data.certifications?.map((c) => `${c.name} (${c.issuer})`).join('; ')}
        </p>
      </div>
    </div>
  );
}
