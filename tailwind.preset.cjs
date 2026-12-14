/* Bright Forge redesign tokens for Tailwind v3.
   In tailwind.config.cjs: presets: [require('./tailwind.preset.cjs')]
   On Tailwind v4, skip this file and import src/styles/bf-theme.css instead. */
module.exports = {
  theme: {
    extend: {
      colors: {
        forge: { DEFAULT: '#F26522', deep: '#E2581C' },
        ember: '#B8430F',
        glow: '#FFB36B',
        ink: { DEFAULT: '#1A1F2B', soft: '#4B5563', mute: '#5B6472' },
        mist: '#C9CFD9',
        tint: { DEFAULT: '#FFF6F0', line: '#F3E1D6' },
        line: { DEFAULT: '#E3E6EB', strong: '#D5D9E0' },
      },
      fontFamily: {
        display: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
};
