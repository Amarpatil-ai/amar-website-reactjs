import { FadeIn } from '../../../components/animations';
import type { ServiceCard } from '../../../data/homeContent';

interface Props {
  cards: ServiceCard[];
}

export function WhatICanDoSection({ cards }: Props) {
  return (
    <section id="services" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            What I Can Do
          </h2>
          <p className="mt-2 text-slate-400">
            Core capabilities and focus areas.
          </p>
        </FadeIn>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, i) => (
            <FadeIn key={card.id} delay={i * 0.1}>
              <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-6 transition hover:border-primary-500/50">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-500/20 text-primary-400">
                  <span className="text-lg font-semibold">{card.icon.slice(0, 1).toUpperCase()}</span>
                </div>
                <h3 className="mt-4 font-semibold text-white">{card.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{card.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
