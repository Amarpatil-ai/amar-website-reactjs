import { FadeIn } from '../../../components/animations';
import type { TimelineEntry } from '../../../data/homeContent';

interface Props {
  education: TimelineEntry[];
  experience: TimelineEntry[];
}

function Timeline({ items, title }: { items: TimelineEntry[]; title: string }) {
  return (
    <div>
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-4">
        {items.map((entry, i) => (
          <FadeIn key={entry.id} delay={i * 0.05}>
            <li className="border-l-2 border-primary-500/50 pl-4">
              <p className="font-medium text-white">{entry.title}</p>
              <p className="text-sm text-slate-400">
                {entry.subtitle} · {entry.period}
              </p>
              {entry.description && (
                <p className="mt-1 text-sm text-slate-300">{entry.description}</p>
              )}
            </li>
          </FadeIn>
        ))}
      </ul>
    </div>
  );
}

export function EducationExperienceSection({ education, experience }: Props) {
  return (
    <section id="education-experience" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Education & Experience
          </h2>
          <p className="mt-2 text-slate-400">
            Background and career timeline.
          </p>
        </FadeIn>
        <div className="mt-10 grid gap-12 lg:grid-cols-2">
          <Timeline items={education} title="Education" />
          <Timeline items={experience} title="Experience" />
        </div>
      </div>
    </section>
  );
}
