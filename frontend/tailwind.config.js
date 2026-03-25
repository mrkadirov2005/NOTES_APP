export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#f4f7fb',
        card: '#ffffff',
        ink: '#1e2a3a',
        muted: '#6b7a90',
        brand: '#1b72e8',
        accent: '#ffd166'
      },
      boxShadow: {
        soft: '0 10px 30px rgba(30, 42, 58, 0.12)'
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
