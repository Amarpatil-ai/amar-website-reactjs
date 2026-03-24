import { useState } from 'react';
import { FadeIn } from '../../../components/animations';
import type { ProjectItem } from '../../../data/homeContent';

interface Props {
  projects: ProjectItem[];
  categories: string[];
}

export function RecentWorksSection({ projects, categories }: Props) {
  const [filter, setFilter] = useState('All');

  const filtered =
    filter === 'All'
      ? projects
      : projects.filter((p) => p.category === filter);

  return (
    <section id="works" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Recent Works
          </h2>
          <p className="mt-2 text-slate-400">
            Selected projects and deliverables.
          </p>
        </FadeIn>
        {categories.length > 1 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === cat
                    ? 'bg-primary-500 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, i) => (
            <FadeIn key={project.id} delay={i * 0.05}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-700/50 bg-slate-800/50 transition hover:border-primary-500/50">
                {project.imageUrl && (
                  <img
                    src={project.imageUrl}
                    alt=""
                    className="h-40 w-full flex-shrink-0 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-xs font-medium text-primary-400">
                    {project.category}
                  </span>
                  <h3 className="mt-1 font-semibold text-white">{project.title}</h3>
                  {project.description && (
                    <p className="mt-2 flex-1 text-sm text-slate-400">
                      {project.description}
                    </p>
                  )}
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
