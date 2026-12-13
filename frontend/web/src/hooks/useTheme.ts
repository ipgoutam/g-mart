
import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";
export type ThemePreference = "system" | Theme;

const STORAGE_KEY = "gmart-theme";

const getInitialPreference = (): ThemePreference => {
  if (typeof window === "undefined") return "system";

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (
      saved === "system" ||
      saved === "light" ||
      saved === "dark"
    ) {
      return saved;
    }
  } catch {
    // Use system preference if storage is unavailable.
  }

  return "system";
};

const getSystemTheme = (): Theme => {
  if (typeof window === "undefined") return "light";

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export function useTheme() {
  const [preference, setPreference] =
    useState<ThemePreference>(getInitialPreference);

  const [systemTheme, setSystemTheme] =
    useState<Theme>(getSystemTheme);

  const theme: Theme =
    preference === "system" ? systemTheme : preference;

  // Listen for changes in the device's appearance setting.
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    setSystemTheme(mediaQuery.matches ? "dark" : "light");

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Apply the resolved theme across the entire application.
  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;

    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Ignore storage errors.
    }
  }, [theme, preference]);

  const toggleTheme = useCallback(() => {
    setPreference(theme === "dark" ? "light" : "dark");
  }, [theme]);

  return {
    theme,
    preference,
    setPreference,
    toggleTheme,
  };
}
