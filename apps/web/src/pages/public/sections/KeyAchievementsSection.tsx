import { FadeIn } from '../../../components/animations';

export function KeyAchievementsSection() {
  const achievements = [
    {
      icon: '📉',
      metric: '6 months → 8 weeks',
      label: 'Reduced enterprise deployment cycle',
      description: 'Streamlined release processes and CI/CD pipelines',
    },
    {
      icon: '📊',
      metric: '30%',
      label: 'Improved sprint predictability',
      description: 'Enhanced estimation accuracy and planning processes',
    },
    {
      icon: '🚀',
      metric: '22%',
      label: 'Increased team velocity',
      description: 'Optimized workflows and removed bottlenecks',
    },
    {
      icon: '👥',
      metric: '2M+',
      label: 'Users served by platforms',
      description: 'Scaled systems to handle enterprise-level traffic',
    },
    {
      icon: '🤝',
      metric: 'Cross-functional',
      label: 'Led product, design, and engineering teams',
      description: 'Fostered collaboration across disciplines',
    },
    {
      icon: '✅',
      metric: '95%+',
      label: 'On-time delivery rate',
      description: 'Consistent execution and risk management',
    },
  ];

  return (
    <section id="achievements" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl text-center">
            Key Achievements
          </h2>
          <p className="mt-4 text-center text-slate-400 max-w-2xl mx-auto">
            Measurable impact delivered across enterprise transformations and team optimization initiatives.
          </p>
        </FadeIn>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((achievement, index) => (
            <FadeIn key={index} delay={index * 0.1}>
              <div className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-800/50 p-6 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-slate-800/70">
                <div className="text-4xl mb-4">{achievement.icon}</div>
                <div className="text-3xl font-bold text-white mb-2">{achievement.metric}</div>
                <h3 className="text-lg font-semibold text-primary-400 mb-2">{achievement.label}</h3>
                <p className="text-sm text-slate-400 flex-grow">{achievement.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
