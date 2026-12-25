/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Official PLANOVA Brand Palette
        planova: {
          brown: {
            DEFAULT: '#724319', // Deep Brown - Headings, brand anchor, text accents
            50: '#FBF7F2',
            100: '#F4ECE4',
            200: '#E7D5C4',
            300: '#D5B69C',
            400: '#BA8D6B',
            500: '#9E663B',
            600: '#875127',
            700: '#724319', // Official Deep Brown
            800: '#5A3414',
            900: '#42250E',
            950: '#2A1608',
          },
          rose: {
            DEFAULT: '#D88180', // Muted Rose - Primary buttons, active states, highlights
            50: '#FDF7F7',
            100: '#FAEBEB',
            200: '#F4D4D3',
            300: '#EBB4B3',
            400: '#E29B9A',
            500: '#D88180', // Official Muted Rose
            600: '#C56665',
            700: '#AA4E4D',
            800: '#8E403F',
            900: '#763837',
            950: '#451D1C',
          },
          pink: {
            DEFAULT: '#F7B1B0', // Soft Pink - Cards, decorative elements, secondary highlights
            50: '#FFF9F9',
            100: '#FFF0F0',
            200: '#FEE0E0',
            300: '#FDC8C8',
            400: '#FBB5B4',
            500: '#F7B1B0', // Official Soft Pink
            600: '#EE8887',
            700: '#DD605F',
            800: '#B84544',
            900: '#943837',
          },
          cream: {
            DEFAULT: '#FEEAC7', // Warm Cream - Main light backgrounds and content sections
            50: '#FFFCF7',
            100: '#FFF9EE',
            200: '#FEF3DB',
            300: '#FEEAC7', // Official Warm Cream
            400: '#FCD89E',
            500: '#F8BF6A',
            600: '#EAA13A',
            700: '#C57E1E',
            800: '#9E611B',
            900: '#7F4E1A',
          },
          olive: {
            DEFAULT: '#CAD182', // Soft Olive Green - Secondary accents, success states, decorative details
            50: '#FAFBF3',
            100: '#F4F6E5',
            200: '#E8ECCB',
            300: '#DBE2AE',
            400: '#D2DA96',
            500: '#CAD182', // Official Soft Olive Green
            600: '#B1BA63',
            700: '#919A46',
            800: '#747C38',
            900: '#5F6630',
          },
          // Elegant dark theme equivalents preserving warm tone
          dark: {
            bg: '#1C1613',
            card: '#29211C',
            surface: '#362C26',
            border: '#4D3F36',
            text: '#FDF7F2',
            muted: '#C9B8AB',
          }
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Cinzel', 'Georgia', 'serif'],
        hindi: ['Rozha One', 'Noto Sans Devanagari', 'sans-serif'],
      },
      boxShadow: {
        'warm-sm': '0 2px 8px -2px rgba(114, 67, 25, 0.08)',
        'warm-md': '0 6px 20px -4px rgba(114, 67, 25, 0.12), 0 2px 6px -2px rgba(114, 67, 25, 0.06)',
        'warm-lg': '0 12px 32px -4px rgba(114, 67, 25, 0.16), 0 4px 12px -2px rgba(114, 67, 25, 0.08)',
        'rose-glow': '0 8px 24px -4px rgba(216, 129, 128, 0.35)',
        'olive-glow': '0 8px 24px -4px rgba(202, 209, 130, 0.35)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-warm': 'pulseWarm 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseWarm: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.75' },
        },
      },
    },
  },
  plugins: [],
}
