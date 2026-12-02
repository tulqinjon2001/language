"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { cn, Segmented } from "@/components/ui";
import { setTheme, ThemeChoice, useTheme } from "@/lib/theme";

const NEXT: Record<ThemeChoice, ThemeChoice> = { system: "light", light: "dark", dark: "system" };
const LABEL: Record<ThemeChoice, string> = { system: "Tizim bo'yicha", light: "Yorug'", dark: "Qorong'i" };
const ICON = { system: Monitor, light: Sun, dark: Moon };

/** Bitta tugma: Tizim → Yorug' → Qorong'i */
export function ThemeButton({ className }: { className?: string }) {
  const theme = useTheme() ?? "system";
  const Icon = ICON[theme];
  const label = `Mavzu: ${LABEL[theme]}. Almashtirish uchun bosing`;
  return (
    <button
      type="button"
      onClick={() => setTheme(NEXT[theme])}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg active:scale-95",
        className,
      )}
    >
      <Icon className="size-[18px]" />
    </button>
  );
}

/** Uchta variantli tanlagich (sozlamalar va yon panel uchun) */
export function ThemeSwitch({ size = "sm", labels = true }: { size?: "sm" | "md"; labels?: boolean }) {
  const theme = useTheme() ?? "system";
  return (
    <Segmented
      size={size}
      value={theme}
      onChange={setTheme}
      options={(["system", "light", "dark"] as const).map((v) => {
        const Icon = ICON[v];
        return {
          value: v,
          label: (
            <span className="inline-flex items-center gap-1.5" title={LABEL[v]}>
              <Icon className="size-4" />
              <span className={labels ? "" : "sr-only"}>{v === "system" ? "Tizim" : LABEL[v]}</span>
            </span>
          ),
        };
      })}
    />
  );
}
