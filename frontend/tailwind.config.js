/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#F0F6FF',
        primary:    '#0EA5E9',
        secondary:  '#14B8A6',
        accent:     '#06B6D4',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      keyframes: {
        /* page enter */
        'page-in': {
          '0%':   { opacity: '0', transform: 'translateY(18px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0)   scale(1)' },
        },
        /* slide-up stagger */
        'slide-up': {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        /* 3-D card tilt shimmer */
        'shimmer': {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition:  '200% center' },
        },
        /* floating bob */
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        /* pulse ring */
        'ping-slow': {
          '75%, 100%': { transform: 'scale(2)', opacity: '0' },
        },
        /* gradient shift for hero */
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':      { backgroundPosition: '100% 50%' },
        },
        /* sidebar item pop */
        'pop': {
          '0%':   { transform: 'scale(0.92)', opacity: '0' },
          '60%':  { transform: 'scale(1.04)' },
          '100%': { transform: 'scale(1)',    opacity: '1' },
        },
        /* number count pulse */
        'count-in': {
          '0%':   { opacity: '0', transform: 'scale(0.7)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        /* horizontal marquee for offline banner */
        'marquee': {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'page-in':    'page-in 0.45s cubic-bezier(0.22,1,0.36,1) both',
        'slide-up':   'slide-up 0.4s cubic-bezier(0.22,1,0.36,1) both',
        'shimmer':    'shimmer 2.5s linear infinite',
        'float':      'float 4s ease-in-out infinite',
        'ping-slow':  'ping-slow 2s cubic-bezier(0,0,0.2,1) infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
        'pop':        'pop 0.35s cubic-bezier(0.22,1,0.36,1) both',
        'count-in':   'count-in 0.5s cubic-bezier(0.22,1,0.36,1) both',
        'marquee':    'marquee 18s linear infinite',
      },
      backgroundSize: {
        '200%': '200% auto',
        '300%': '300% 300%',
      },
      boxShadow: {
        'glass':   '0 8px 32px 0 rgba(14,165,233,0.10)',
        'card-3d': '0 20px 40px -12px rgba(14,165,233,0.18), 0 4px 16px -4px rgba(0,0,0,0.06)',
        'glow-sky':'0 0 24px 4px rgba(14,165,233,0.25)',
        'glow-teal':'0 0 24px 4px rgba(20,184,166,0.20)',
      },
    },
  },
  plugins: [],
}
