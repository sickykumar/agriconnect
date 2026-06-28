// tailwind.config.js
// This tells Tailwind which files to look at for class names.

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class", // enable dark mode using a "dark" class on <html>
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Our main green brand color
        brand: {
          light: "#86efac",
          DEFAULT: "#16a34a",
          dark: "#15803d",
        },
      },
    },
  },
  plugins: [],
};
