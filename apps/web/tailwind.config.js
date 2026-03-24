/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#f5e6ff',
          500: '#8b3db8',
          600: '#6b2d8a',
          700: '#4c1a88',
          800: '#3d1570',
          900: '#2e1054',
        },
        accent: {
          pink: '#c3205d',
          purple: '#4c1a88',
        },
        accentBg: {
          dark: '#1A242E',
          darker: '#151b23',
          charcoal: '#20262E',
        },
      },
      backgroundImage: {
        'gradient-accent': 'linear-gradient(135deg, #4c1a88 0%, #c3205d 100%)',
        'gradient-accent-hover': 'linear-gradient(135deg, #5c2a98 0%, #d3306d 100%)',
        'gradient-site-bg': 'linear-gradient(180deg, #1A1C2A 0%, #14151D 50%, #0f1015 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'scroll-skill': 'scrollSkill 25s linear infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        scrollSkill: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
    },
  },
  plugins: [],
};
