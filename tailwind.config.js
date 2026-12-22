/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bgDark: '#0B1020',
        panelDark: '#111827',
        panelBorder: 'rgba(255, 255, 255, 0.08)',
        glassBg: 'rgba(255, 255, 255, 0.04)',
        glassHover: 'rgba(255, 255, 255, 0.08)',
        primaryBlue: '#3B82F6',
        secondaryCyan: '#06B6D4',
        accentGreen: '#22C55E',
        accentAmber: '#F59E0B',
        accentRose: '#EF4444',
        textMuted: '#94A3B8',
        textLight: '#F8FAFC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        glow: '0 0 20px rgba(59, 130, 246, 0.25)',
        glowCyan: '0 0 20px rgba(6, 182, 212, 0.25)',
        glowGreen: '0 0 20px rgba(34, 197, 94, 0.25)',
      },
      borderRadius: {
        '16': '16px',
      },
    },
  },
  plugins: [],
};
