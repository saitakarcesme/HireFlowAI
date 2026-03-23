"use client";

import { useSyncExternalStore } from "react";
import { type AppTheme, THEME_STORAGE_KEY } from "@/lib/theme";

const themes: Array<{ value: AppTheme; label: string }> = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
];

const listeners = new Set<() => void>();

function getSnapshot(): AppTheme {
  if (typeof document === "undefined") {
    return "dark";
  }

  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerSnapshot(): AppTheme {
  return "dark";
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function notifyListeners() {
  listeners.forEach((listener) => {
    listener();
  });
}

function applyTheme(theme: AppTheme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  notifyListeners();
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-border bg-panel-muted p-1">
      {themes.map((option) => {
        const active = theme === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => applyTheme(option.value)}
            className={`rounded-full px-3.5 py-2 text-sm ${
              active
                ? "bg-brand text-brand-ink"
                : "text-copy hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
