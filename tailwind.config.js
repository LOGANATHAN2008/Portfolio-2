/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        editorial: {
          white: '#FFFFFF',
          snow: '#F6F9FF',
          ice: '#EAF2FF',
          sky: '#BFD9FF',
          electric: '#2F6BFF',
          royal: '#1D4ED8',
          navy: '#0A1B4D',
          ink: '#0B1220',
          body: '#4B5878',
          midnight: '#050D26',
          abyss: '#08153B',
        },
        surface: {
          primary: 'var(--bg-primary)',
          snow: 'var(--bg-snow)',
          ice: 'var(--bg-ice)',
          glass: 'var(--bg-glass)',
          border: 'var(--border-sky)',
        },
        ink: {
          primary: 'var(--text-ink)',
          body: 'var(--text-body)',
          muted: 'var(--text-muted)',
        },
        accent: {
          electric: '#2F6BFF',
          royal: '#1D4ED8',
          navy: '#0A1B4D',
          sky: '#BFD9FF',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Sora"', 'system-ui', 'sans-serif'],
        accent: ['"Sora"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        year: ['"Outfit"', '"Plus Jakarta Sans"', '"Sora"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '24px',
        'card-lg': '32px',
        'card-xl': '36px',
      },
      boxShadow: {
        glass: 'var(--shadow-glass)',
        'glass-hover': 'var(--shadow-glass-hover)',
        'blue-glow': '0 14px 36px -8px rgba(47, 107, 255, 0.36)',
        pill: 'var(--shadow-pill)',
      },
      backgroundImage: {
        'editorial-gradient': 'linear-gradient(135deg, #0A1B4D 0%, #1D4ED8 45%, #2F6BFF 100%)',
        'footer-gradient': 'linear-gradient(180deg, #0A1B4D 0%, #1D4ED8 100%)',
      },
    },
  },
  plugins: [],
};
