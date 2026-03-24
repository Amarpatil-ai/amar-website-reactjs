import type { ResumeSchema } from '@pm-portfolio/shared';

interface Profile {
  fullName?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedIn?: string;
  photoUrl?: string | null;
}

interface Props {
  data: ResumeSchema;
  profile?: Profile | null;
}

export function SidebarDarkTemplate({ data, profile }: Props) {
  return (
    <div className="resume-sidebar-dark flex max-w-4xl overflow-hidden bg-white text-slate-800 print:max-w-none">
      {/* Left sidebar - dark */}
      <aside className="flex w-[36%] flex-col bg-[#1a2332] p-6 text-white print:p-5">
        {profile?.photoUrl && (
          <div className="mb-4 flex justify-center">
            <img
              src={profile.photoUrl}
              alt={profile.fullName}
              className="h-28 w-28 rounded-full object-cover ring-2 ring-white/20"
            />
          </div>
        )}
        {!profile?.photoUrl && (
          <div className="mb-4 flex justify-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/10 text-3xl font-bold">
              {profile?.fullName?.charAt(0) ?? '?'}
            </div>
          </div>
        )}

        <h2 className="border-b border-white/30 pb-2 text-xs font-bold uppercase tracking-wider">
          Contact
        </h2>
        <ul className="mt-3 space-y-2 text-sm">
          {profile?.email && (
            <li className="flex items-center gap-2">
              <span className="text-white/60">Email</span>
              <span>{profile.email}</span>
            </li>
          )}
          {profile?.phone && (
            <li className="flex items-center gap-2">
              <span className="text-white/60">Phone</span>
              <span>{profile.phone}</span>
            </li>
          )}
          {profile?.location && (
            <li className="flex items-center gap-2">
              <span className="text-white/60">Location</span>
              <span>{profile.location}</span>
            </li>
          )}
          {profile?.linkedIn && (
            <li className="flex items-center gap-2">
              <span className="text-white/60">LinkedIn</span>
              <span className="truncate">{profile.linkedIn}</span>
            </li>
          )}
        </ul>

        <h2 className="mt-6 border-b border-white/30 pb-2 text-xs font-bold uppercase tracking-wider">
          Education
        </h2>
        <div className="mt-3 space-y-3 text-sm">
          {data.education?.map((e, i) => (
            <div key={i}>
              <p className="font-medium">{e.degree}</p>
              <p className="text-white/80">{e.institution}</p>
              {e.year && <p className="text-xs text-white/60">{e.year}</p>}
            </div>
          ))}
        </div>

        <h2 className="mt-6 border-b border-white/30 pb-2 text-xs font-bold uppercase tracking-wider">
          Certifications
        </h2>
        <div className="mt-3 space-y-2 text-sm">
          {data.certifications?.map((c) => (
            <p key={c.id}>
              {c.name} — {c.issuer}
              {c.date && ` (${c.date})`}
            </p>
          ))}
        </div>
      </aside>

      {/* Right main content */}
      <main className="flex-1 p-8 print:p-6">
        <header className="border-b-2 border-slate-200 pb-4">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-slate-900">
            {profile?.fullName ?? 'Your Name'}
          </h1>
          <p className="mt-1 text-lg font-medium text-slate-600">{profile?.title ?? 'Project Manager'}</p>
        </header>

        <section className="mt-6">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
            Summary
          </h2>
          <p className="mt-2 text-sm leading-relaxed">{data.summary || 'Add your professional summary here.'}</p>
        </section>

        <section className="mt-6">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
            Expertise
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {data.skills?.flatMap((g) => g.items)?.map((s, i) => (
              <span key={i} className="rounded bg-slate-100 px-2 py-0.5 text-xs">
                {s}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
            Experience
          </h2>
          <div className="mt-4 space-y-5">
            {data.experience?.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between">
                  <h3 className="font-bold">{exp.role}</h3>
                  <span className="text-sm text-slate-500">{exp.period}</span>
                </div>
                <p className="text-sm font-medium text-slate-600">{exp.company}</p>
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
      </main>
    </div>
  );
}
