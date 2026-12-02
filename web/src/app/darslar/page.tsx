"use client";

import Link from "next/link";
import { Check, ChevronRight, Gauge, Lock, Play } from "lucide-react";
import { Badge, Bar, Button, Card, cn, PageHeader, Skeleton } from "@/components/ui";
import { LESSONS } from "@/lib/lessons";
import { lessonState } from "@/lib/lessonState";
import { useProgress } from "@/lib/progress";

export default function Darslar() {
  const p = useProgress();
  if (!p) return <Skeleton />;

  const done = LESSONS.filter((l) => p.lessons[l.id]).length;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={<Badge tone="brand">A1 · Boshlang&apos;ich</Badge>}
        title="Darslar"
        description="Har bir dars 15 daqiqa: dialog, gapirish, so'zlar, grammatika, mashqlar va AI bilan suhbat. Darslar ketma-ket ochiladi."
        action={
          <Button href="/daraja" variant="secondary" icon={<Gauge className="size-4" />}>
            {p.placement ? `Darajam: ${p.placement.level}` : "Darajani aniqlash"}
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">A1 kursi</span>
          <span className="text-sm text-muted tabular-nums">
            {done} / {LESSONS.length} dars
          </span>
        </div>
        <Bar value={done} max={LESSONS.length} tone={done === LESSONS.length ? "success" : "brand"} className="mt-3 h-2.5" />
      </Card>

      <ol className="relative space-y-3">
        <span aria-hidden className="absolute top-6 bottom-6 left-[27px] w-0.5 bg-line" />
        {LESSONS.map((l, i) => {
          const st = lessonState(p, i);
          const best = p.lessons[l.id]?.best;
          const body = (
            <>
              <span
                className={cn(
                  "relative z-10 grid size-14 shrink-0 place-items-center rounded-2xl text-2xl ring-4 ring-bg",
                  st === "done" && "bg-emerald-50 dark:bg-emerald-500/15",
                  st === "current" && "bg-brand-600 shadow-lift dark:bg-brand-500",
                  st === "locked" && "bg-surface-2 grayscale",
                )}
              >
                {l.emoji}
                {st === "done" && (
                  <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-emerald-500 text-white ring-2 ring-bg">
                    <Check className="size-3" strokeWidth={3.5} />
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-muted">{l.n}-dars</div>
                <div className={cn("truncate font-display text-lg font-bold", st === "locked" && "text-muted")}>{l.title}</div>
                <div className="truncate text-sm text-muted">{l.goal}</div>
              </div>
              {st === "done" && <Badge tone={best! >= 80 ? "success" : "warning"}>{best}%</Badge>}
              {st === "current" && (
                <span className="hidden items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white sm:inline-flex dark:bg-brand-500 dark:text-brand-950">
                  <Play className="size-4" fill="currentColor" /> Boshlash
                </span>
              )}
              {st === "locked" ? <Lock className="size-4 text-subtle" /> : <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />}
            </>
          );
          return (
            <li key={l.id}>
              {st === "locked" ? (
                <div className="flex items-center gap-4 rounded-2xl border border-dashed border-line bg-bg px-4 py-3" aria-disabled title="Oldingi darsni tugating">
                  {body}
                </div>
              ) : (
                <Link
                  href={`/darslar/${l.id}`}
                  className={cn(
                    "group flex items-center gap-4 rounded-2xl border bg-surface px-4 py-3 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift",
                    st === "current" ? "border-brand-300 dark:border-brand-500/50" : "border-line hover:border-brand-300 dark:hover:border-brand-500/50",
                  )}
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
