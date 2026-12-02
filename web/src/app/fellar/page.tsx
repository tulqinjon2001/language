"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Dumbbell, Search, SearchX } from "lucide-react";
import { Badge, Button, Card, Chip, cn, PageHeader, Segmented, Skeleton } from "@/components/ui";
import Rules from "@/components/VerbRules";
import { useProgress } from "@/lib/progress";
import { plain, withStress } from "@/lib/vocab";
import { ASPECT_LABEL, group, Group, GROUP_LABEL, VERBS } from "@/lib/verbs";

type Filter = "all" | Group | "ipf" | "pf";

export default function Fellar() {
  const p = useProgress();
  const [tab, setTab] = useState<"list" | "rules">("list");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  if (!p) return <Skeleton />;

  const query = q.trim().toLowerCase();
  const list = VERBS.filter((v) => {
    if (filter === "ipf" || filter === "pf") {
      if (v.aspect !== filter) return false;
    } else if (filter !== "all" && group(v) !== filter) return false;
    return !query || plain(v.inf).includes(query) || v.uz.toLowerCase().includes(query);
  });

  const practiced = Object.values(p.verbStats).reduce((a, s) => a + s.right + s.wrong, 0);
  const right = Object.values(p.verbStats).reduce((a, s) => a + s.right, 0);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={
          <Link href="/grammatika" className="hover:text-fg">
            ← Grammatika
          </Link>
        }
        title="Fe'llar"
        description="Rus fe'llarining zamonlar, shaxslar va rod bo'yicha shakllari. Jadvalni o'rganing, so'ng mashqda mustahkamlang."
        action={
          <Button href="/fellar/mashq" size="lg" icon={<Dumbbell className="size-5" />}>
            Mashq boshlash
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <Mini label="Fe'llar" value={VERBS.length} />
        <Mini label="Mashq javoblari" value={practiced} />
        <Mini label="Aniqlik" value={practiced ? `${Math.round((right / practiced) * 100)}%` : "—"} />
      </div>

      <div className="mb-5">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "list", label: "Fe'llar ro'yxati" },
            { value: "rules", label: "Qoidalar" },
          ]}
        />
      </div>

      {tab === "rules" ? (
        <Rules />
      ) : (
        <>
          <div className="space-y-3">
            <label className="relative block">
              <span className="sr-only">Qidirish</span>
              <Search className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-subtle" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Fe'lni qidiring: читать yoki o'qimoq…"
                className="h-11 w-full rounded-xl border border-line bg-surface pr-4 pl-11 text-[15px] shadow-soft transition outline-none placeholder:text-subtle focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10"
              />
            </label>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0">
              {(
                [
                  ["all", "Hammasi"],
                  ["1", GROUP_LABEL["1"]],
                  ["2", GROUP_LABEL["2"]],
                  ["irr", GROUP_LABEL.irr],
                  ["ipf", ASPECT_LABEL.ipf],
                  ["pf", ASPECT_LABEL.pf],
                ] as [Filter, string][]
              ).map(([k, l]) => (
                <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
                  {l}
                </Chip>
              ))}
            </div>
          </div>

          {list.length === 0 ? (
            <Card className="mt-4 flex flex-col items-center py-12 text-center">
              <SearchX className="size-8 text-subtle" />
              <p className="mt-3 font-semibold">Hech narsa topilmadi</p>
            </Card>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {list.map((v) => {
                const st = p.verbStats[v.id];
                const total = st ? st.right + st.wrong : 0;
                const acc = total ? Math.round((st!.right / total) * 100) : null;
                const g = group(v);
                return (
                  <Link
                    key={v.id}
                    href={`/fellar/${v.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-500/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-lg font-bold">{withStress(v.inf)}</span>
                        <span className="truncate text-sm text-muted">{v.uz}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge tone={g === "irr" ? "warning" : g === "2" ? "info" : "neutral"}>{GROUP_LABEL[g]}</Badge>
                        <Badge tone={v.aspect === "pf" ? "brand" : "neutral"}>{ASPECT_LABEL[v.aspect]}</Badge>
                      </div>
                    </div>
                    {acc !== null && (
                      <span className={cn("text-sm font-bold tabular-nums", acc >= 80 ? "text-emerald-600 dark:text-emerald-400" : acc >= 50 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>
                        {acc}%
                      </span>
                    )}
                    <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Mini({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft">
      <div className="text-xs font-semibold text-muted">{label}</div>
      <div className="mt-1 font-display text-2xl font-extrabold tabular-nums">{value}</div>
    </div>
  );
}
