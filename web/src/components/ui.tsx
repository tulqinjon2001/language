"use client";

import Link from "next/link";
import { Loader2, Volume2 } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { speak } from "@/lib/speech";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

// ---------- Button ----------

type Variant = "primary" | "secondary" | "ghost" | "danger" | "inverse";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white shadow-sm shadow-brand-900/20 hover:bg-brand-700 active:bg-brand-800 disabled:bg-brand-600/50 dark:bg-brand-500 dark:text-brand-950 dark:hover:bg-brand-400",
  secondary: "border border-line bg-surface text-fg hover:bg-surface-2 hover:border-line-strong",
  ghost: "text-fg-2 hover:bg-surface-2 hover:text-fg",
  danger: "text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10",
  inverse: "bg-white text-brand-800 shadow-sm hover:bg-brand-50",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-xl",
  md: "h-11 px-5 text-[15px] gap-2 rounded-xl",
  lg: "h-14 px-6 text-base gap-2.5 rounded-2xl",
};

type ButtonProps = {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  loading?: boolean;
  block?: boolean;
  href?: string;
} & Omit<ComponentProps<"button">, "ref">;

export function Button({ variant = "primary", size = "md", icon, iconRight, loading, block, href, className, children, disabled, ...rest }: ButtonProps) {
  const cls = cn(
    "inline-flex select-none items-center justify-center font-semibold whitespace-nowrap transition-[background,color,border,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    VARIANTS[variant],
    SIZES[size],
    block && "w-full",
    className,
  );
  const content = (
    <>
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
      {iconRight}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  );
}

export function IconButton({ label, className, children, ...rest }: { label: string } & ComponentProps<"button">) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg active:scale-95",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

// ---------- Surfaces ----------

export function Card({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-soft sm:p-6", className)} {...rest}>
      {children}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="font-display text-lg font-bold tracking-tight">{children}</h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, description, action, eyebrow }: { title: ReactNode; description?: ReactNode; action?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 text-sm font-medium text-muted">{eyebrow}</div>}
        <h1 className="font-display text-[28px] leading-tight font-extrabold tracking-tight sm:text-[32px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

// ---------- Badges & chips ----------

type Tone = "neutral" | "brand" | "gold" | "success" | "warning" | "danger" | "info";

const TONES: Record<Tone, string> = {
  neutral: "bg-surface-2 text-fg-2",
  brand: "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300",
  gold: "bg-gold-50 text-gold-700 dark:bg-gold-400/15 dark:text-gold-300",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  danger: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  info: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", TONES[tone], className)}>
      {children}
    </span>
  );
}

export function Chip({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition active:scale-[0.97]",
        active
          ? "border-brand-600 bg-brand-600 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-brand-950"
          : "border-line bg-surface text-fg-2 hover:border-line-strong hover:bg-surface-2",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Segmented<T extends string | number | boolean>({
  value,
  options,
  onChange,
  size = "md",
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" className="inline-flex rounded-xl bg-surface-2 p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-lg font-semibold transition",
              size === "sm" ? "h-8 px-3 text-[13px]" : "h-9 px-3.5 text-sm",
              active ? "bg-surface text-fg shadow-soft" : "text-muted hover:text-fg",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-grid h-5 min-w-5 place-items-center rounded-md border border-current/20 px-1 font-sans text-[11px] font-semibold opacity-60">
      {children}
    </kbd>
  );
}

// ---------- Progress ----------

export function Bar({ value, max, tone = "brand", className }: { value: number; max: number; tone?: "brand" | "gold" | "success" | "inverse"; className?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const fill = {
    brand: "bg-brand-500",
    gold: "bg-gradient-to-r from-gold-300 to-gold-500",
    success: "bg-emerald-500",
    inverse: "bg-white",
  }[tone];
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full", tone === "inverse" ? "bg-white/20" : "bg-surface-3", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Ring({
  value,
  max,
  size = 96,
  stroke = 9,
  tone = "brand",
  children,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  tone?: "brand" | "gold" | "inverse" | "success" | "warning" | "danger";
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  const color = {
    brand: "stroke-brand-500",
    gold: "stroke-gold-400",
    inverse: "stroke-white",
    success: "stroke-emerald-500",
    warning: "stroke-amber-500",
    danger: "stroke-rose-500",
  }[tone];
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={tone === "inverse" ? "stroke-white/20" : "stroke-surface-3"} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={cn(color, "transition-[stroke-dashoffset] duration-700 ease-out")}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

// ---------- Misc ----------

export function SpeakButton({ text, size = "md", className }: { text: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const cls = size === "lg" ? "size-12 [&_svg]:size-5" : size === "sm" ? "size-8 [&_svg]:size-3.5" : "size-10 [&_svg]:size-4";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
      className={cn(
        cls,
        "grid shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-100 active:scale-90 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25",
        className,
      )}
      aria-label="Tinglash"
      title="Tinglash"
    >
      <Volume2 />
    </button>
  );
}

export function TopicIcon({ emoji, size = "md", className }: { emoji: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const s = size === "lg" ? "size-14 text-[28px] rounded-2xl" : size === "sm" ? "size-9 text-lg rounded-xl" : "size-12 text-2xl rounded-2xl";
  return <span className={cn("grid shrink-0 place-items-center bg-surface-2 ring-1 ring-line ring-inset", s, className)}>{emoji}</span>;
}

export function Notice({ tone = "danger", children }: { tone?: "danger" | "info"; children: ReactNode }) {
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={cn(
        "rounded-xl px-4 py-3 text-sm",
        tone === "danger" ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" : "bg-sky-50 text-sky-800 dark:bg-sky-500/10 dark:text-sky-200",
      )}
    >
      {children}
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Yuklanmoqda">
      <div className="h-9 w-56 animate-pulse rounded-xl bg-surface-3" />
      <div className="h-44 animate-pulse rounded-[var(--radius-card)] bg-surface-3" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-[var(--radius-card)] bg-surface-3" />
        <div className="h-28 animate-pulse rounded-[var(--radius-card)] bg-surface-3" />
      </div>
    </div>
  );
}

export function scoreTone(score: number): "success" | "warning" | "danger" {
  if (score >= 85) return "success";
  if (score >= 60) return "warning";
  return "danger";
}
