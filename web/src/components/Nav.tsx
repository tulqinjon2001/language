"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Flame, GraduationCap, House, Layers, Route, Sparkles, UserRound, type LucideIcon } from "lucide-react";
import { Bar, cn } from "@/components/ui";
import { ThemeButton, ThemeSwitch } from "@/components/ThemeToggle";
import { dayKey, levelInfo, streak, useProgress } from "@/lib/progress";
import { useNow } from "@/lib/useNow";

type NavLink = { href: string; label: string; short?: string; icon: LucideIcon; match?: string[]; children?: { href: string; label: string }[]; desktopOnly?: boolean };

const LINKS: NavLink[] = [
  { href: "/", label: "Bosh sahifa", short: "Asosiy", icon: House },
  { href: "/darslar", label: "Darslar", icon: Route },
  { href: "/takrorlash", label: "Takrorlash", short: "Kartalar", icon: Layers },
  {
    href: "/grammatika",
    label: "Grammatika",
    short: "Grammatika",
    icon: GraduationCap,
    match: ["/grammatika", "/fellar", "/kelishiklar"],
    children: [
      { href: "/fellar", label: "Fe'llar" },
      { href: "/kelishiklar", label: "Kelishiklar" },
    ],
  },
  { href: "/matnlar", label: "AI matnlar", short: "Matnlar", icon: Sparkles },
  { href: "/lugat", label: "Lug'at", icon: BookOpen },
  { href: "/profil", label: "Profil", icon: UserRound, desktopOnly: true },
];

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Russkiy bosh sahifa">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 font-display text-[15px] font-extrabold text-white shadow-sm shadow-brand-900/30">
        Ру
      </span>
      {!compact && <span className="font-display text-lg font-extrabold tracking-tight">Russkiy</span>}
    </Link>
  );
}

export default function Nav() {
  const path = usePathname();
  const p = useProgress();
  const now = useNow();
  const ready = p && now;
  const s = ready ? streak(p, now) : 0;
  const lv = levelInfo(p?.xp ?? 0);
  const today = ready ? (p.daily[dayKey(now)] ?? 0) : 0;
  const goal = p?.settings.dailyGoal ?? 50;

  const active = (href: string, match?: string[]) => (href === "/" ? path === "/" : (match ?? [href]).some((m) => path.startsWith(m)));

  return (
    <>
      {/* Desktop: chap panel */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface/70 px-4 py-6 backdrop-blur-xl lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Asosiy menyu">
          {LINKS.map(({ href, label, icon: Icon, match, children }) => (
            <div key={href}>
              <Link
                href={href}
                aria-current={path === href ? "page" : undefined}
                className={cn(
                  "group flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition",
                  active(href, match) ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <Icon className="size-[18px]" strokeWidth={2.2} />
                {label}
              </Link>
              {children && active(href, match) && (
                <div className="mt-1 mb-1 ml-[22px] flex flex-col border-l border-line pl-3">
                  {children.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      aria-current={path.startsWith(c.href) ? "page" : undefined}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-sm font-semibold transition",
                        path.startsWith(c.href) ? "text-brand-700 dark:text-brand-300" : "text-muted hover:text-fg",
                      )}
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="mt-auto mb-3 flex items-center justify-between px-2">
          <span className="text-xs font-semibold text-muted">Mavzu</span>
          <ThemeSwitch labels={false} />
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-gold-50 text-gold-500 dark:bg-gold-400/15">
                <Flame className="size-5" fill="currentColor" />
              </span>
              <div>
                <div className="font-display text-lg leading-none font-extrabold">{s}</div>
                <div className="text-xs text-muted">kun ketma-ket</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted">Daraja</div>
              <div className="font-display font-extrabold">{lv.level}</div>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-xs text-muted">
            <span>Kunlik maqsad</span>
            <span className="font-semibold text-fg-2">
              {Math.min(today, goal)}/{goal} XP
            </span>
          </div>
          <Bar value={today} max={goal} tone="gold" className="mt-1.5" />
        </div>
      </aside>

      {/* Mobil: yuqori panel */}
      <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 items-center gap-1 rounded-full bg-gold-50 px-3 text-sm font-bold text-gold-600 dark:bg-gold-400/15 dark:text-gold-300">
              <Flame className="size-4" fill="currentColor" /> {s}
            </span>
            <span className="inline-flex h-8 items-center rounded-full bg-surface-2 px-3 text-sm font-bold text-fg-2">{p?.xp ?? 0} XP</span>
            <ThemeButton />
            <Link
              href="/profil"
              aria-label="Profil"
              className={cn("-mr-1 grid size-9 place-items-center rounded-xl transition", path.startsWith("/profil") ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "text-muted hover:bg-surface-2")}
            >
              <UserRound className="size-[18px]" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobil: pastki tablar */}
      <nav
        aria-label="Asosiy menyu"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-6">
          {LINKS.filter((x) => !x.desktopOnly).map(({ href, label, short, icon: Icon, match }) => {
            const on = active(href, match);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn("flex flex-col items-center gap-1 pt-2 pb-2.5 text-[10.5px] font-semibold transition", on ? "text-brand-600 dark:text-brand-300" : "text-subtle")}
              >
                <span className={cn("grid h-7 w-11 place-items-center rounded-full transition", on && "bg-brand-50 dark:bg-brand-500/15")}>
                  <Icon className="size-[19px]" strokeWidth={on ? 2.4 : 2} />
                </span>
                {short ?? label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
