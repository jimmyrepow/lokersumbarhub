"use client";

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
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d9cebb] text-brand-navy transition hover:border-brand-primary hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:cursor-wait"
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}
