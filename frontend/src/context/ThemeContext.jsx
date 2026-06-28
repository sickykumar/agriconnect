// src/context/ThemeContext.jsx
// This keeps track of light/dark mode for the whole app.
// It adds or removes a "dark" class on the <html> element,
// which is how Tailwind's dark mode works.

import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Read the saved theme, or default to "light"
  const savedTheme = localStorage.getItem("theme") || "light";
  const [theme, setTheme] = useState(savedTheme);

  // Whenever the theme changes, update the <html> class and save it
  useEffect(() => {
    const root = document.documentElement; // the <html> element
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Switch between light and dark
  function toggleTheme() {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
