import type { ResumeSchema } from '@pm-portfolio/shared';

interface Props {
  data: ResumeSchema;
  profile?: { fullName?: string; title?: string; email?: string } | null;
}

export function ModernTemplate({ data, profile }: Props) {
  return (
    <div className="resume-modern max-w-3xl bg-white p-8 text-slate-800 print:p-6">
      <header className="border-b-2 border-primary-600 pb-4">
        <h1 className="text-2xl font-bold">{profile?.fullName ?? 'Your Name'}</h1>
        <p className="text-primary-600">{profile?.title ?? data.summary?.slice(0, 80) ?? 'PM'}</p>
        {profile?.email && <p className="mt-1 text-sm text-slate-600">{profile.email}</p>}
      </header>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-primary-600">
          Summary
        </h2>
        <p className="mt-2 text-sm leading-relaxed">{data.summary}</p>
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-primary-600">
          Experience
        </h2>
        <div className="mt-3 space-y-4">
          {data.experience?.map((exp) => (
            <div key={exp.id}>
              <div className="flex justify-between">
                <h3 className="font-semibold">{exp.role}</h3>
                <span className="text-sm text-slate-500">{exp.period}</span>
              </div>
              <p className="text-sm text-primary-600">{exp.company}</p>
              <ul className="mt-2 ml-4 list-disc space-y-1 text-sm">
                {exp.bullets?.map((b, i) => (
                  <li key={i}>
                    {b.text}
                    {b.metric && <span className="font-medium"> ({b.metric})</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-primary-600">Skills</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {data.skills?.flatMap((g) => g.items)?.map((s, i) => (
            <span key={i} className="rounded bg-slate-100 px-2 py-0.5 text-xs">
              {s}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-primary-600">
          Education
        </h2>
        {data.education?.map((e, i) => (
          <p key={i} className="mt-1 text-sm">
            <strong>{e.degree}</strong> – {e.institution}
            {e.year && ` (${e.year})`}
          </p>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-primary-600">
          Certifications
        </h2>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {data.certifications?.map((c) => (
            <span key={c.id}>
              {c.name} – {c.issuer}
              {c.date && ` (${c.date})`}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
