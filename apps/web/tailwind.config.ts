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
        'bg-dark': '#1a1b1e',
        'bg-secondary': '#2b2d31',
        'bg-tertiary': '#313338',
        'primary': '#718096',
        'primary-hover': '#4a5568',
        'wolf': '#4a5568',
        'wolf-light': '#718096',
        'wolf-dark': '#2d3748',
        'success': '#48bb78',
        'warning': '#f0b232',
        'danger': '#e53e3e',
        'text-primary': '#f2f3f5',
        'text-secondary': '#b5bac1',
        'text-muted': '#949ba4',
        'border': '#3f4147',
        'moon': '#f0b232',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
