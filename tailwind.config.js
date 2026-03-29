/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fhenixBg: "#060606",
        fhenixSurface: "#121212",
        fhenixNeon: "#00ff41", 
        fhenixMuted: "#222222",
        fhenixHighlight: "#1a3320",
        textMain: "#ffffff",
        textDim: "#8c8c8c",
      },
      fontFamily: {
        mono: ['"Space Mono"', 'monospace'],
        sans: ['Inter', 'sans-serif']
      }
    },
  },
  plugins: [],
}
