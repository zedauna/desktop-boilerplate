// tailwind config
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/**/*.{html,js}", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],

  daisyui: {
    themes: [
      "light",
      "dark",
      "corporate",
      "cupcake",
      "bumblebee",
      "emerald",
      "synthwave",
      "halloween",
      "forest",
      "aqua",
    ],
  },
};
