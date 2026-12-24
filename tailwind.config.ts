import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F0',
        surface: '#FFFFFF',
        maroon: '#81301E',
        saffron: '#C98228',
        brown: '#49372D',
        verified: '#2E7D32',
      },
      fontFamily: {
        en: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        hi: ["'Noto Sans Devanagari'", 'system-ui', 'sans-serif'],
      },
      lineHeight: {
        devanagari: '1.7',
      },
    },
  },
  plugins: [],
};

export default config;
