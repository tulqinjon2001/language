"use client";

import Link from "next/link";
import { ArrowRight, Blocks, SpellCheck2 } from "lucide-react";
import { Bar, PageHeader, Skeleton } from "@/components/ui";
import { ADJECTIVES, NOUNS } from "@/lib/cases";
import { useProgress } from "@/lib/progress";
import { VERBS } from "@/lib/verbs";

function accuracy(stats: Record<string, { right: number; wrong: number }>, prefix = "") {
  const list = Object.entries(stats).filter(([k]) => k.startsWith(prefix)).map(([, v]) => v);
  const right = list.reduce((a, s) => a + s.right, 0);
  const total = list.reduce((a, s) => a + s.right + s.wrong, 0);
  return { total, acc: total ? Math.round((right / total) * 100) : 0 };
}

export default function Grammatika() {
  const p = useProgress();
  if (!p) return <Skeleton />;

  const verbs = accuracy(p.verbStats);
  const cases = accuracy(p.caseStats, "case:");

  const items = [
    {
      href: "/fellar",
      icon: SpellCheck2,
      title: "Fe'llar",
      desc: "Tuslanish: shaxslar, hozirgi, o'tgan va kelasi zamon, o'tgan zamonda rod (erkak, ayol, o'rta).",
      meta: `${VERBS.length} ta fe'l`,
      stat: verbs,
    },
    {
      href: "/kelishiklar",
      icon: Blocks,
      title: "Kelishiklar",
      desc: "Otlar va sifatlar 6 ta kelishikda, birlik va ko'plikda. Sifatning otga moslashishi.",
      meta: `${NOUNS.length} ta ot · ${ADJECTIVES.length} ta sifat`,
      stat: cases,
    },
  ];

  return (
    <div className="animate-fade-up">
      <PageHeader title="Grammatika" description="Rus tilining eng muhim ikki mavzusi: fe'l tuslanishi va kelishiklar. Har birida jadval, qoidalar va mashq bor." />
      <div className="grid gap-5 md:grid-cols-2">
        {items.map(({ href, icon: Icon, title, desc, meta, stat }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-500/50"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <Icon className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight">{title}</h2>
            <p className="mt-1.5 flex-1 text-[15px] text-muted">{desc}</p>
            <div className="mt-5 text-xs font-semibold text-muted">{meta}</div>
            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-muted">Mashq aniqligi</span>
                <span className="font-semibold tabular-nums">{stat.total ? `${stat.acc}% · ${stat.total} javob` : "hali mashq qilinmagan"}</span>
              </div>
              <Bar value={stat.acc} max={100} tone={stat.acc >= 80 ? "success" : "brand"} className="h-1.5" />
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-300">
              Ochish <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
