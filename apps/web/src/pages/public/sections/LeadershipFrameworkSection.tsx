import { FadeIn } from '../../../components/animations';
import { FaSyncAlt } from 'react-icons/fa';
import { FaHandshake } from 'react-icons/fa';
import { FaShieldAlt } from 'react-icons/fa';
import { FaCog } from 'react-icons/fa';

export function LeadershipFrameworkSection() {
  const frameworks = [
    {
      title: 'Agile Implementation',
      description: 'Sprint planning, backlog grooming, retrospectives, velocity tracking.',
      icon: FaSyncAlt,
      color: 'text-blue-400',
    },
    {
      title: 'Stakeholder Alignment',
      description: 'Transparent reporting, roadmap clarity, expectation management.',
      icon: FaHandshake,
      color: 'text-yellow-400',
    },
    {
      title: 'Risk Management',
      description: 'Early risk detection, mitigation strategies, delivery predictability.',
      icon: FaShieldAlt,
      color: 'text-red-400',
    },
    {
      title: 'Performance Optimization',
      description: 'CI/CD automation, DevOps collaboration, system performance tuning.',
      icon: FaCog,
      color: 'text-slate-400',
    },
  ];

  return (
    <section id="leadership-framework" className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl text-center">
            How I Lead Engineering Teams
          </h2>
          <p className="mt-4 text-center text-slate-400 max-w-2xl mx-auto">
            A systematic approach to building high-performing teams and delivering consistent results.
          </p>
        </FadeIn>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {frameworks.map((framework, index) => {
            const IconComponent = framework.icon;
            return (
              <FadeIn key={index} delay={index * 0.1}>
                <div className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-800/30 p-6 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-slate-800/50 hover:scale-105">
                  <div className={`mb-4 ${framework.color}`}>
                    <IconComponent className="text-4xl" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{framework.title}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed flex-grow">{framework.description}</p>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
