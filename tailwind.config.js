/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dark athletic palette
        ink:    { DEFAULT: '#0F0F0F', 800: '#1A1A1A', 700: '#242424', 600: '#2E2E2E', 500: '#3A3A3A', 400: '#4A4A4A' },
        lime:   { DEFAULT: '#C8FF00', dim: '#A8D800', dark: '#7A9E00', glow: 'rgba(200,255,0,0.15)' },
        steel:  { DEFAULT: '#8A8A8A', light: '#B0B0B0', dim: '#5A5A5A' },
        red:    { hot: '#FF3B30', dim: '#CC2D24' },
        amber:  { hot: '#FF9F0A', dim: '#CC7F08' },
        blue:   { cool: '#0A84FF', dim: '#0068CC' },
      },
      fontFamily: {
        display: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        'lime-glow': '0 0 20px rgba(200,255,0,0.25)',
        'card': '0 1px 3px rgba(0,0,0,0.4)',
        'modal': '0 24px 64px rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [],
}
