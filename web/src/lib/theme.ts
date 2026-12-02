import { useSyncExternalStore } from "react";

// Mavzu tanlovi: "system" (tizimga ergashish), "light" yoki "dark".
// Haqiqiy rang <html data-theme="light|dark"> atributi orqali qo'llanadi.

export type ThemeChoice = "system" | "light" | "dark";

import { THEME_KEY } from "./theme-script";

const listeners = new Set<() => void>();

function read(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function apply(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function setTheme(choice: ThemeChoice) {
  try {
    if (choice === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // saqlab bo'lmasa ham joriy sahifada qo'llaymiz
  }
  apply(choice);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // Gidratsiya qayta chizilsa ham (masalan, xatodan keyin) atribut yo'qolmasin
  if (!document.documentElement.dataset.theme) apply(read());
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (read() === "system") apply("system");
    cb();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) {
      apply(read());
      cb();
    }
  };
  mq.addEventListener("change", onSystem);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", onSystem);
    window.removeEventListener("storage", onStorage);
  };
}

/** Joriy tanlov; serverda null */
export function useTheme(): ThemeChoice | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Hozir amalda qaysi rang ko'rinmoqda */
export function resolvedDark(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
}
