import React, { createContext, useContext, useState, useEffect } from "react";

/**
 * ThemeContext — global theme state.
 *
 * Themes:
 *   "dark"     — Broadcast Dark (default). Sets html.classList="dark" + data-theme="dark".
 *   "heritage" — Athletic Heritage Light. Sets data-theme="heritage", removes "dark" class.
 *
 * The class toggle ("dark") is used by Tailwind v4 dark: variants.
 * The data-theme attribute drives the CSS custom property overrides.
 * Both must stay in sync.
 */

const ThemeContext = createContext(null);

const STORAGE_KEY = "gr-theme";
export const THEMES = { DARK: "dark", HERITAGE: "heritage" };

function applyTheme(theme) {
  const html = document.documentElement;
  html.setAttribute("data-theme", theme);
  if (theme === THEMES.DARK) {
    html.classList.add("dark");
  } else {
    html.classList.remove("dark");
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored === THEMES.HERITAGE ? THEMES.HERITAGE : THEMES.DARK;
    } catch {
      return THEMES.DARK;
    }
  });

  // Apply DOM changes whenever theme changes
  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch { /* localStorage blocked (private mode) */ }
  }, [theme]);

  const setTheme = (t) => setThemeState(t);
  const toggleTheme = () =>
    setThemeState((prev) => (prev === THEMES.DARK ? THEMES.HERITAGE : THEMES.DARK));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

export default ThemeContext;
