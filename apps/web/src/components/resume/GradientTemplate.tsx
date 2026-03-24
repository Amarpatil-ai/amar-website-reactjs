import type { ResumeSchema } from '@pm-portfolio/shared';

interface Profile {
  fullName?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  photoUrl?: string | null;
}

interface Props {
  data: ResumeSchema;
  profile?: Profile | null;
}

export function GradientTemplate({ data, profile }: Props) {
  return (
    <div className="resume-gradient max-w-4xl overflow-hidden bg-white text-slate-800 print:max-w-none">
      {/* Header with gradient */}
      <header
        className="px-8 py-6 text-white print:py-5"
        style={{ background: 'linear-gradient(135deg, #4c1a88 0%, #c3205d 100%)' }}
      >
        <div className="flex items-center gap-6">
          {profile?.photoUrl ? (
            <img
              src={profile.photoUrl}
              alt={profile.fullName}
              className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-white/30"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
              {profile?.fullName?.charAt(0) ?? '?'}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold">{profile?.fullName ?? 'Your Name'}</h1>
            <p className="mt-0.5 text-white/90">{profile?.title ?? 'Project Manager'}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm">
              {profile?.email && <span>{profile.email}</span>}
              {profile?.phone && <span>{profile.phone}</span>}
              {profile?.location && <span>{profile.location}</span>}
            </div>
          </div>
        </div>
      </header>

      <div className="p-8 print:p-6">
        <section>
          <h2
            className="border-b-2 pb-2 text-sm font-bold uppercase tracking-wider"
            style={{ borderColor: '#4c1a88', color: '#4c1a88' }}
          >
            Professional Summary
          </h2>
          <p className="mt-3 text-sm leading-relaxed">
            {data.summary || 'Add your professional summary here.'}
          </p>
        </section>

        <section className="mt-6">
          <h2
            className="border-b-2 pb-2 text-sm font-bold uppercase tracking-wider"
            style={{ borderColor: '#4c1a88', color: '#4c1a88' }}
          >
            Experience
          </h2>
          <div className="mt-4 space-y-5">
            {data.experience?.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between">
                  <h3 className="font-bold">{exp.role}</h3>
                  <span className="text-sm text-slate-500">{exp.period}</span>
                </div>
                <p className="text-sm" style={{ color: '#4c1a88' }}>{exp.company}</p>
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

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <section>
            <h2
              className="border-b-2 pb-2 text-sm font-bold uppercase tracking-wider"
              style={{ borderColor: '#4c1a88', color: '#4c1a88' }}
            >
              Skills
            </h2>
            <div className="mt-3 space-y-2">
              {data.skills?.map((g) => (
                <div key={g.id}>
                  <p className="text-xs font-medium text-slate-600">{g.name}</p>
                  <p className="text-sm">{g.items.join(', ')}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2
              className="border-b-2 pb-2 text-sm font-bold uppercase tracking-wider"
              style={{ borderColor: '#4c1a88', color: '#4c1a88' }}
            >
              Education
            </h2>
            <div className="mt-3 space-y-2">
              {data.education?.map((e, i) => (
                <p key={i} className="text-sm">
                  <strong>{e.degree}</strong> — {e.institution}
                  {e.year && ` (${e.year})`}
                </p>
              ))}
            </div>
          </section>
        </div>

        <section className="mt-6">
          <h2
            className="border-b-2 pb-2 text-sm font-bold uppercase tracking-wider"
            style={{ borderColor: '#4c1a88', color: '#4c1a88' }}
          >
            Certifications
          </h2>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {data.certifications?.map((c) => (
              <span key={c.id}>
                {c.name} — {c.issuer}
                {c.date && ` (${c.date})`}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
