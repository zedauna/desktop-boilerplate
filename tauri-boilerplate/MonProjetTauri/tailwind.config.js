// tailwind config
module.exports = {
  content: [
    "./src/**/*.{html,js,ts,jsx,tsx}",
    "./src/index.html"
  ],
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      "light", "dark", "corporate", "cupcake", "bumblebee",
      "emerald", "synthwave", "halloween", "forest", "aqua"
    ]
  }
}
