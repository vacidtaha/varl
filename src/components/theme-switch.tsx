"use client";

import { useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "auto";
const KEY = "theme";
const DEFAULT: Theme = "dark"; // seçim yapılmadıysa site koyu açılır (layout'taki script ile aynı)
const options: { id: Theme; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "auto", label: "Auto" },
];

/** Seçimi <html data-theme> üzerine uygular; "auto" sistem tercihini izler */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const resolved =
    theme === "auto"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;
}

// Kayıtlı seçim dış kaynak (localStorage): sunucuda varsayılan, istemcide kayıtlı değer; seçim değişince aboneler uyanır
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};
const readTheme = (): Theme => {
  const saved = localStorage.getItem(KEY);
  return saved === "light" || saved === "dark" || saved === "auto" ? saved : DEFAULT;
};
const serverTheme = (): Theme => DEFAULT;

export default function ThemeSwitch() {
  // İlk yüklemede kayıtlı seçimi okur (layout'taki script temayı zaten uygulamış olur)
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);

  // Auto'dayken sistem teması değişirse takip et
  useEffect(() => {
    if (theme !== "auto") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("auto");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const select = (t: Theme) => {
    localStorage.setItem(KEY, t);
    applyTheme(t);
    listeners.forEach((l) => l());
  };

  return (
    <div role="radiogroup" aria-label="Appearance" className="flex items-center">
      {options.map((o, i) => (
        <span key={o.id} className="flex items-center">
          {i > 0 && <span className="mx-2.5 h-3 w-px bg-border" aria-hidden="true" />}
          <button
            type="button"
            role="radio"
            aria-checked={theme === o.id}
            onClick={() => select(o.id)}
            className={`cursor-pointer ${theme === o.id ? "text-text" : "text-text-tertiary"}`}
          >
            {o.label}
          </button>
        </span>
      ))}
    </div>
  );
}
