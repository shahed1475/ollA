import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'deep-space': '#0A0A0F',
        'void-grey': '#1A1A24',
        'cyber-violet': '#7C3AED',
        'neon-cyan': '#06B6D4',
      },
      borderRadius: {
        'xl': '16px',
      },
      transitionDuration: {
        'fast': '150ms',
      },
    },
  },
  plugins: [],
};

export default config;
