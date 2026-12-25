"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";
const THEME_STORAGE_KEY = "sumbarhub-theme";

export function SiteThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");

    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        root.dataset.shTheme = savedTheme;
        setTheme(savedTheme);
      } else {
        delete root.dataset.shTheme;
        setTheme(colorScheme.matches ? "dark" : "light");
      }
    } catch (error) {
      console.warn("Preferensi tema SUMBARHUB tidak dapat dibaca dari penyimpanan lokal.", error);
      setTheme(colorScheme.matches ? "dark" : "light");
    }

    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      if (!root.dataset.shTheme) setTheme(event.matches ? "dark" : "light");
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        root.dataset.shTheme = event.newValue;
        setTheme(event.newValue);
      } else {
        delete root.dataset.shTheme;
        setTheme(colorScheme.matches ? "dark" : "light");
      }
    };

    colorScheme.addEventListener("change", onSystemThemeChange);
    window.addEventListener("storage", onStorage);
    return () => {
      colorScheme.removeEventListener("change", onSystemThemeChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggleTheme = () => {
    if (!theme) return;
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.shTheme = nextTheme;
    setTheme(nextTheme);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.warn("Preferensi tema SUMBARHUB tidak dapat disimpan di penyimpanan lokal.", error);
    }
  };

  const nextTheme = theme === "dark" ? "terang" : "gelap";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme ? `Aktifkan tema ${nextTheme}` : "Memuat preferensi tema"}
      aria-pressed={theme === "dark"}
      disabled={!theme}
      title={theme ? `Aktifkan tema ${nextTheme}` : "Memuat preferensi tema"}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-brand-navy transition hover:border-brand-primary hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:cursor-wait"
    >
      {theme === "dark" ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
