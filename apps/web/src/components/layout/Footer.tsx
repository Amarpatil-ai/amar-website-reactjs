import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/20 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} Amar Patil. Project Manager Portfolio.
          </p>
          <div className="flex gap-6">
            <Link to="/blog" className="text-sm text-slate-400 transition hover:text-accent-pink">
              Blog
            </Link>
            <Link to="/resume" className="text-sm text-slate-400 transition hover:text-accent-pink">
              Resume
            </Link>
            <a href="#contact" className="text-sm text-slate-400 transition hover:text-accent-pink">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
