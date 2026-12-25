/** Colours come from Indian road signs: green boards, yellow highway stones, asphalt and white paint. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c2321',
        muted: '#56615d',
        line: '#d5dad3',
        paper: '#f6f7f4',
        board: { DEFAULT: '#0f6b47', dark: '#0a4f34', light: '#e3f0e9' },
        highway: { DEFAULT: '#f5b800', light: '#fff3cc' },
        custom: '#d9541e',
        danger: { DEFAULT: '#b3261e', light: '#fbeae9' },
      },
      fontFamily: { sans: ['"Anek Latin Variable"', '"Anek Devanagari Variable"', 'system-ui', 'sans-serif'] },
      maxWidth: { page: '72rem' },
    },
  },
};
