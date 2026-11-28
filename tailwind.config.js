/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#0B0D12',
          deep: '#06070A',
          surface: '#10141D',
          hover: '#191F2D',
        },
        charcoal: {
          DEFAULT: '#151922',
          card: '#151922',
          elevated: '#1A202C',
          muted: '#202736',
          border: '#2A2F3D',
        },
        saffron: {
          light: '#FDE68A',
          DEFAULT: '#F59E0B',
          rich: '#D97706',
          dark: '#B45309',
          glow: 'rgba(245, 158, 11, 0.25)',
        },
        gold: {
          subtle: '#2A2F3D',
          accent: '#D4AF37',
          bright: '#FACC15',
          border: '#3F3520',
        },
        emeraldBadge: {
          DEFAULT: '#10B981',
          glow: 'rgba(16, 185, 129, 0.2)',
          dark: '#065F46',
        },
        crimsonAlert: {
          DEFAULT: '#EF4444',
          glow: 'rgba(239, 68, 68, 0.25)',
          dark: '#991B1B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heritage: ['Cinzel', 'Merriweather', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'laser-scan': 'laserScan 2.5s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        laserScan: {
          '0%, 100%': { transform: 'translateY(0%)' },
          '50%': { transform: 'translateY(100%)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}
