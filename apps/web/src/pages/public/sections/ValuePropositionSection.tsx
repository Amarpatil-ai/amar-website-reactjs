import { FadeIn } from '../../../components/animations';

export function ValuePropositionSection() {
  const valueProps = [
    {
      title: 'Scalable Architecture',
      description: 'Design modular, maintainable front-end systems optimized for long-term scalability and performance.',
      icon: '🏗️',
    },
    {
      title: 'Delivery Acceleration',
      description: 'Implement agile frameworks, sprint optimization, and stakeholder alignment to reduce cycle time.',
      icon: '⚡',
    },
    {
      title: 'Business-Driven Execution',
      description: 'Align engineering output with measurable business outcomes, revenue goals, and operational efficiency.',
      icon: '🎯',
    },
  ];

  return (
    <section id="value-proposition" className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl text-center">
            What I Bring to Engineering Teams
          </h2>
          <p className="mt-4 text-center text-slate-400 max-w-2xl mx-auto">
            Combining technical depth with strategic execution to deliver measurable business impact.
          </p>
        </FadeIn>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {valueProps.map((prop, index) => (
            <FadeIn key={index} delay={index * 0.1}>
              <div className="group relative flex h-full flex-col rounded-2xl border border-slate-700/50 bg-slate-800/30 p-8 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-slate-800/50">
                <div className="text-5xl mb-4">{prop.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{prop.title}</h3>
                <p className="text-slate-300 leading-relaxed flex-grow">{prop.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
