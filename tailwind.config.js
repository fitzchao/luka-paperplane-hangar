/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#FFFDF9',
          100: '#FBF7EE',
          200: '#F3EBDC',
          300: '#E7DAC3',
          400: '#D4C2A3',
        },
        ink: {
          900: '#24303C',
          700: '#425263',
          500: '#6C7D8E',
          400: '#92A2B2',
        },
        skycraft: {
          50: '#EEF7FF',
          100: '#D8EDFF',
          400: '#5AA9F0',
          500: '#358CE0',
          600: '#2171C2',
        },
        sunny: {
          100: '#FFF0D6',
          400: '#FFA94D',
          500: '#F58529',
          600: '#DA6A12',
        },
        meadow: {
          100: '#E2F6EB',
          500: '#38B27A',
          600: '#248F5E',
        },
        stamp: {
          red: '#E05247',
          coral: '#F26B5E',
          amber: '#D9821E',
        },
      },
      fontFamily: {
        display: [
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"SF Pro Rounded"',
          '"Nunito"',
          'system-ui',
          'sans-serif',
        ],
        body: [
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"SF Pro Text"',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        craft: '0 6px 20px -4px rgba(59, 46, 30, 0.08), 0 2px 6px -1px rgba(59, 46, 30, 0.05)',
        'craft-lg': '0 14px 32px -8px rgba(59, 46, 30, 0.14), 0 4px 10px -2px rgba(59, 46, 30, 0.06)',
        tactile: '0 4px 0 0 rgba(36, 48, 60, 0.14)',
        'tactile-sky': '0 5px 0 0 #1E64AC',
        'tactile-sunny': '0 5px 0 0 #C85E0B',
        'tactile-meadow': '0 5px 0 0 #1D7A4E',
      },
    },
  },
  plugins: [],
};
