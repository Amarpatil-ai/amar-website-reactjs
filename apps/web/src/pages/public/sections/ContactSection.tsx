import { Link } from 'react-router-dom';
import { FadeIn } from '../../../components/animations';

interface Props {
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  linkedIn?: string | null;
  github?: string | null;
}

export function ContactSection({ email, phone, location, linkedIn, github }: Props) {
  const contactItems = [
    { label: 'Email', value: email, href: email ? `mailto:${email}` : undefined, icon: '📧' },
    { label: 'Phone', value: phone, href: phone ? `tel:${phone}` : undefined, icon: '📱' },
    { label: 'Location', value: location, href: undefined, icon: '📍' },
  ].filter((i) => i.value);

  const socialLinks = [
    { label: 'LinkedIn', href: linkedIn, icon: '💼' },
    { label: 'GitHub', href: github, icon: '💻' },
  ].filter((s) => s.href);

  return (
    <section id="contact" className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-900/50">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl text-center">
            Let's Build Scalable Products Together
          </h2>
          <p className="mt-4 text-center text-slate-400 max-w-2xl mx-auto">
            Ready to transform your engineering delivery? Let's discuss how I can help accelerate your team's velocity.
          </p>
        </FadeIn>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {contactItems.map((item) => (
            <FadeIn key={item.label}>
              <div className="flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-800/50 p-6 backdrop-blur-sm">
                <div className="text-3xl mb-3">{item.icon}</div>
                <p className="text-sm text-slate-500 mb-1">{item.label}</p>
                {item.href ? (
                  <a
                    href={item.href}
                    className="font-medium text-white hover:text-primary-400 transition"
                  >
                    {item.value}
                  </a>
                ) : (
                  <p className="font-medium text-white">{item.value}</p>
                )}
              </div>
            </FadeIn>
          ))}

          {socialLinks.map((link) => (
            <FadeIn key={link.label}>
              <a
                href={link.href || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-800/50 p-6 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-slate-800/70"
              >
                <div className="text-3xl mb-3">{link.icon}</div>
                <p className="text-sm text-slate-500 mb-1">{link.label}</p>
                <p className="font-medium text-white hover:text-primary-400 transition">
                  View Profile →
                </p>
              </a>
            </FadeIn>
          ))}

          <FadeIn>
            <Link
              to="/resume"
              className="flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-800/50 p-6 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-slate-800/70"
            >
              <div className="text-3xl mb-3">📄</div>
              <p className="text-sm text-slate-500 mb-1">Resume</p>
              <p className="font-medium text-white hover:text-primary-400 transition">
                Download Resume →
              </p>
            </Link>
          </FadeIn>
        </div>

        <FadeIn delay={0.3}>
          <div className="mt-12 text-center">
            <a
              href={email ? `mailto:${email}` : '#contact'}
              className="inline-block rounded-lg bg-gradient-accent px-8 py-4 font-semibold text-white transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary-500/50"
            >
              📅 Book a Strategy Call
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
