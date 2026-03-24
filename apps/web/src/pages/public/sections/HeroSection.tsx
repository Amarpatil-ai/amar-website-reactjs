import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FadeIn } from '../../../components/animations';
import { OrbitalSkills } from '../../../components/orbital/OrbitalSkills';
import type { profile as ProfileType } from '../../../data/homeContent';

const iconMap: Record<string, JSX.Element> = {
  location: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  phone: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  email: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  website: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  ),
};

interface Props {
  profile: Partial<typeof ProfileType> & Pick<typeof ProfileType, 'fullName' | 'title'>;
  heroImageUrl?: string | null;
  skills?: unknown[];
}

const TYPING_SPEED = 100;
const PAUSE_AFTER = 2000;

export function HeroSection({ profile, heroImageUrl }: Props) {
  const heroSrc = heroImageUrl || profile.photoUrl || '/me.png';
  const fullName = profile.fullName || 'Amar Patil';
  const [visibleLength, setVisibleLength] = useState(0);

  useEffect(() => {
    if (visibleLength >= fullName.length) {
      const pause = setTimeout(() => setVisibleLength(0), PAUSE_AFTER);
      return () => clearTimeout(pause);
    }
    const t = setTimeout(() => setVisibleLength((n) => n + 1), TYPING_SPEED);
    return () => clearTimeout(t);
  }, [visibleLength, fullName.length]);

  useEffect(() => {
    setVisibleLength(0);
  }, [fullName]);

  const socialLinks = [
    { href: profile.linkedIn, icon: 'in', label: 'LinkedIn' },
    { href: profile.github, icon: 'gh', label: 'GitHub' },
  ].filter((s) => s.href);

  return (
    <section id="home" className="min-h-[85vh] px-4 py-16 sm:px-6 lg:flex lg:items-center lg:gap-12 lg:px-8">
      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
        <div className="order-2 lg:order-1">
          <div className="relative mx-auto flex max-w-md items-center justify-center lg:max-w-full">
            <OrbitalSkills
              photoSrc={heroSrc}
              photoAlt={profile.fullName ?? ''}
            />
          </div>
        </div>

        <div className="order-1 mt-8 lg:order-2 lg:mt-0">
          <FadeIn delay={0.1}>
            <span className="inline-block rounded-full bg-gradient-accent px-4 py-2 text-sm font-medium text-white">
              Hello There!
            </span>
          </FadeIn>
          <FadeIn delay={0.2}>
            <h1 className="mt-4 flex flex-nowrap items-center gap-2 font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl xl:text-4xl">
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="flex shrink-0 items-center"
              >
                <svg className="h-8 w-8 text-primary-400 sm:h-9 sm:w-9 lg:h-10 lg:w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="whitespace-nowrap"
              >
                I&apos;m{' '}
              </motion.span>
              <span className="gradient-text inline-block min-w-[1ch] overflow-hidden whitespace-nowrap">
                {fullName.slice(0, visibleLength)}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="inline-block w-[2px] align-middle"
                >
                  |
                </motion.span>
              </span>
            </h1>
          </FadeIn>
          <FadeIn delay={0.3}>
            <p className="mt-2 text-xl text-slate-300">{profile.title}</p>
          </FadeIn>
          <FadeIn delay={0.4}>
            <div className="mt-6 space-y-3">
              {profile.location && (
                <div className="flex items-center gap-3 text-slate-300">
                  {iconMap.location}
                  <span>{profile.location}</span>
                </div>
              )}
              {profile.phone && (
                <div className="flex items-center gap-3 text-slate-300">
                  {iconMap.phone}
                  <span>{profile.phone}</span>
                </div>
              )}
              {profile.email && (
                <div className="flex items-center gap-3 text-slate-300">
                  {iconMap.email}
                  <a href={`mailto:${profile.email}`} className="hover:text-white transition">
                    {profile.email}
                  </a>
                </div>
              )}
              {profile.website && (
                <div className="flex items-center gap-3 text-slate-300">
                  {iconMap.website}
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                    {profile.website}
                  </a>
                </div>
              )}
            </div>
          </FadeIn>
          <FadeIn delay={0.5}>
            <div className="mt-6 flex gap-4">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/5 text-white transition hover:border-accent-pink hover:bg-white/5"
                  aria-label={s.label}
                >
                  {s.icon === 'in' && (
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  )}
                  {s.icon === 'gh' && (
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                  )}
                </a>
              ))}
            </div>
          </FadeIn>
          <FadeIn delay={0.6}>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/resume"
                className="rounded-lg bg-gradient-accent px-6 py-3 font-medium text-white transition hover:opacity-90"
              >
                View My Profile
              </Link>
              <a
                href="#contact"
                className="rounded-lg border border-white/40 px-6 py-3 font-medium text-white transition hover:bg-white/10"
              >
                Contact
              </a>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
