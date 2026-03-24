import { FadeIn } from '../../../components/animations';

export function TestimonialsSection() {
  const testimonials = [
    {
      quote: 'Amar brought structure and execution discipline to our engineering processes. Delivery timelines improved significantly.',
      author: 'CTO',
      company: 'Enterprise Retail Client',
    },
    {
      quote: 'Strong technical depth combined with exceptional stakeholder communication.',
      author: 'Product Director',
      company: 'Fortune 500 Company',
    },
    {
      quote: 'Transformed our front-end delivery velocity while maintaining high code quality standards.',
      author: 'VP Engineering',
      company: 'Tech Enterprise',
    },
  ];

  return (
    <section id="testimonials" className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl text-center">
            What Leaders Say
          </h2>
          <p className="mt-4 text-center text-slate-400 max-w-2xl mx-auto">
            Feedback from executives and stakeholders on delivery impact.
          </p>
        </FadeIn>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <FadeIn key={index} delay={index * 0.1}>
              <div className="flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-800/50 p-8 backdrop-blur-sm">
                <div className="text-4xl mb-4 text-primary-400">"</div>
                <p className="text-slate-300 text-lg leading-relaxed mb-6 flex-grow">{testimonial.quote}</p>
                <div className="border-t border-slate-700/50 pt-4">
                  <p className="font-semibold text-white">{testimonial.author}</p>
                  <p className="text-sm text-slate-400">{testimonial.company}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
