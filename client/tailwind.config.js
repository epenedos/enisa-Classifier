/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // CrowdStrike-inspired color palette
        cs: {
          dark: '#0F1419',
          darker: '#0A0E13',
          panel: '#1A1F26',
          border: '#2A3139',
          hover: '#253039',
          text: {
            primary: '#E1E8ED',
            secondary: '#8B98A5',
            muted: '#536471'
          },
          red: {
            DEFAULT: '#F91C3D',
            dark: '#DC1E3D',
            light: '#FF4458'
          },
          orange: {
            DEFAULT: '#FF6C0A',
            dark: '#E55F00',
            light: '#FF8533'
          },
          yellow: {
            DEFAULT: '#FFD400',
            dark: '#E5BE00',
            light: '#FFDD33'
          },
          green: {
            DEFAULT: '#00C853',
            dark: '#00A844',
            light: '#33D673'
          },
          blue: {
            DEFAULT: '#1D9BF0',
            dark: '#1A8CD8',
            light: '#4AAFF5'
          },
          purple: {
            DEFAULT: '#7856FF',
            dark: '#6644E5',
            light: '#9473FF'
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace']
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
};