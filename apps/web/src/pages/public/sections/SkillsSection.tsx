import { FadeIn } from '../../../components/animations';
import type { SkillItem } from '../../../data/homeContent';

interface Props {
  skills: SkillItem[];
}

export function SkillsSection({ skills }: Props) {
  return (
    <section id="skills" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Skills
          </h2>
          <p className="mt-2 text-slate-400">
            Technologies and competencies.
          </p>
        </FadeIn>
        <div className="mt-10 flex flex-wrap gap-4">
          {skills.map((skill, i) => (
            <FadeIn key={skill.name} delay={i * 0.03}>
              <div className="rounded-lg border border-slate-700/50 bg-slate-800/50 px-4 py-2">
                <span className="font-medium text-white">{skill.name}</span>
                <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full bg-primary-500"
                    style={{ width: `${skill.percent}%` }}
                  />
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
