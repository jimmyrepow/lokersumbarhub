"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const THEME_STORAGE_KEY = "tugaskawan-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    let hasSavedTheme = false;

    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        root.dataset.tkTheme = savedTheme;
        setTheme(savedTheme);
        hasSavedTheme = true;
      }
    } catch (error) {
      console.warn("Preferensi tema tidak dapat dibaca dari penyimpanan lokal.", error);
    }

    if (!hasSavedTheme) {
      const currentTheme = root.dataset.tkTheme;
      if (currentTheme === "light" || currentTheme === "dark") {
        setTheme(currentTheme);
      } else {
        delete root.dataset.tkTheme;
        setTheme(colorScheme.matches ? "dark" : "light");
      }
    }

    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      if (!root.dataset.tkTheme) setTheme(event.matches ? "dark" : "light");
    };
    colorScheme.addEventListener("change", onSystemThemeChange);
    return () => colorScheme.removeEventListener("change", onSystemThemeChange);
  }, []);

  const toggleTheme = () => {
    if (!theme) return;
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.tkTheme = nextTheme;
    setTheme(nextTheme);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.warn("Preferensi tema tidak dapat disimpan di penyimpanan lokal.", error);
    }
  };

  const nextThemeLabel = theme === "dark" ? "terang" : "gelap";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme ? `Aktifkan tema ${nextThemeLabel}` : "Memuat preferensi tema"}
      aria-pressed={theme === "dark"}
      disabled={!theme}
      title={theme ? `Aktifkan tema ${nextThemeLabel}` : "Memuat preferensi tema"}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:cursor-wait"
    >
      {theme === "dark" ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
