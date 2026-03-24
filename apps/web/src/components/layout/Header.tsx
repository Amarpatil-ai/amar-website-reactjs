import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { to: '/#home', label: 'Home' },
  { to: '/#about', label: 'About' },
  { to: '/#services', label: 'Services' },
  { to: '/#skills', label: 'Skills' },
  { to: '/#experience', label: 'Experiences' },
  { to: '/#portfolio', label: 'Portfolio' },
  { to: '/#contact', label: 'Contact' },
  { to: '/blog', label: 'Blog' },
  { to: '/resume', label: 'Resume' },
];

const virtuoNavLinks = [
  { to: '/home2#home', label: 'Home' },
  { to: '/home2#services', label: 'Services' },
  { to: '/home2#about', label: 'About' },
  { to: '/resume', label: 'Resume' },
  { to: '/home2#portfolio', label: 'Portfolio' },
  { to: '/home2#pricing', label: 'Pricing' },
  { to: '/home2#contact', label: 'Contact' },
  { to: '/blog', label: 'Blog' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isVirtuo = location.pathname === '/home2';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const basePath = location.pathname === '/home2' ? '/home2' : '/';
  const linkTo = (link: (typeof navLinks)[0]) => {
    if (link.to === '/home2' || link.to === '/resume') return link.to;
    if (link.to.startsWith('/#')) return `${basePath}${link.to.slice(1)}`;
    return link.to;
  };

  const linkClass = (link: (typeof navLinks)[0]) => {
    const to = linkTo(link);
    const hash = to.includes('#') ? to.split('#')[1] : null;
    const isPageLink = link.to === '/home2' || link.to === '/resume';
    const isActive = isPageLink
      ? location.pathname === link.to
      : location.pathname === basePath &&
        ((hash && location.hash === `#${hash}`) || (hash === 'home' && !location.hash));
    const activeClass = isVirtuo ? 'text-sky-400' : 'text-accent-pink';
    const hoverClass = isVirtuo ? 'hover:text-sky-400' : 'hover:text-accent-pink';
    return `px-4 py-2 text-sm font-medium text-white transition ${hoverClass} ${isActive ? activeClass : 'text-white/90'}`;
  };

  const virtuoLinkClass = (link: (typeof virtuoNavLinks)[0]) => {
    const hash = link.to.includes('#') ? link.to.split('#')[1] : null;
    const isActive = hash ? location.hash === `#${hash}` : (link.label === 'Home' && !location.hash);
    return `px-4 py-2 text-sm font-medium transition hover:text-sky-400 ${isActive ? 'text-sky-400 border-b-2 border-sky-400' : 'text-white/90'}`;
  };

  const headerBg = isVirtuo
    ? (scrolled ? 'bg-[#080c14]' : 'bg-[#080c14]/90')
    : (scrolled ? 'bg-gradient-accent' : 'bg-transparent');
  const links = isVirtuo ? virtuoNavLinks : navLinks;
  const getLinkTo = isVirtuo ? ((link: { to: string }) => link.to) : linkTo;
  const getLinkClass = isVirtuo ? virtuoLinkClass : linkClass;

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-300 ${headerBg}`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-8 lg:px-10">
        <Link to={isVirtuo ? '/home2' : '/'} className="font-display text-xl font-bold text-white">
          Amar Patil
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link key={`${link.to}-${link.label}`} to={getLinkTo(link)} className={getLinkClass(link)}>
              {link.label}
            </Link>
          ))}
        </div>

        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded p-2 text-white md:hidden"
          aria-label="Toggle menu"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`border-t border-white/10 md:hidden ${isVirtuo ? 'bg-[#080c14]/98' : scrolled ? 'bg-primary-700/95' : 'bg-[#1A1C2A]/95 backdrop-blur-sm'}`}
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {links.map((link) => (
                <Link
                  key={`${link.to}-${link.label}`}
                  to={getLinkTo(link)}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded px-3 py-2.5 text-white/90 ${isVirtuo ? 'hover:text-sky-400' : 'hover:text-accent-pink'}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
