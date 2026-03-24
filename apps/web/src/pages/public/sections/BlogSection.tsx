import { FadeIn } from '../../../components/animations';

export function BlogSection() {
  const posts = [
    {
      title: 'How I Improved Sprint Velocity by 22%',
      excerpt: 'Practical strategies for optimizing agile processes and team performance.',
      category: 'Agile',
    },
    {
      title: 'Modernizing Legacy Front-End Systems',
      excerpt: 'A step-by-step approach to transforming outdated architectures.',
      category: 'Architecture',
    },
    {
      title: 'Leading Cross-Functional Engineering Teams',
      excerpt: 'Lessons learned from managing product, design, and engineering alignment.',
      category: 'Leadership',
    },
    {
      title: 'Agile Execution in Enterprise Environments',
      excerpt: 'Navigating complexity and delivering results in large organizations.',
      category: 'Enterprise',
    },
  ];

  return (
    <section id="blog" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl text-center">
            Insights on Engineering Leadership & Scalable Systems
          </h2>
          <p className="mt-4 text-center text-slate-400 max-w-2xl mx-auto">
            Practical insights from leading engineering teams and delivering enterprise solutions.
          </p>
        </FadeIn>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {posts.map((post, index) => (
            <FadeIn key={index} delay={index * 0.1}>
              <article className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-800/50 p-6 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-slate-800/70 cursor-pointer">
                <div className="mb-3">
                  <span className="inline-block rounded-full bg-primary-500/20 px-3 py-1 text-xs font-medium text-primary-400">
                    {post.category}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-400 transition">
                  {post.title}
                </h3>
                <p className="text-slate-400 flex-grow">{post.excerpt}</p>
                <div className="mt-4 flex items-center gap-2 text-sm text-primary-400">
                  <span>Read more</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
