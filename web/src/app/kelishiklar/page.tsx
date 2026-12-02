"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Dumbbell } from "lucide-react";
import CaseRules, { caseColor } from "@/components/CaseRules";
import { Badge, Bar, Button, Card, Chip, cn, PageHeader, Segmented, Skeleton } from "@/components/ui";
import { ADJ_TYPE_LABEL, ADJECTIVES, adjLemma, CASES, Gender, GENDER_LABEL, NOUNS } from "@/lib/cases";
import { useProgress } from "@/lib/progress";
import { withStress } from "@/lib/vocab";

type Tab = "rules" | "nouns" | "adjs";

export default function Kelishiklar() {
  const p = useProgress();
  const [tab, setTab] = useState<Tab>("rules");
  const [gender, setGender] = useState<Gender | "all">("all");

  if (!p) return <Skeleton />;

  const stat = (key: string) => p.caseStats[key];

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={
          <Link href="/grammatika" className="hover:text-fg">
            ← Grammatika
          </Link>
        }
        title="Kelishiklar"
        description="Otlar va sifatlar 6 ta kelishikda qanday o'zgaradi. Qoidani o'qing, jadvalni ko'ring, so'ng jumlalarda mashq qiling."
        action={
          <Button href="/kelishiklar/mashq" size="lg" icon={<Dumbbell className="size-5" />}>
            Mashq boshlash
          </Button>
        }
      />

      <Card className="mb-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-semibold">Kelishiklar bo&apos;yicha aniqlik</h2>
          <span className="text-xs text-muted">mashq natijalaringiz</span>
        </div>
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {CASES.map((c, i) => {
            const s = stat(`case:${c.id}`);
            const total = s ? s.right + s.wrong : 0;
            const acc = total ? Math.round((s!.right / total) * 100) : 0;
            return (
              <div key={c.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-bold", caseColor(i))}>{c.short}</span>
                    {c.uz}
                  </span>
                  <span className="text-xs font-semibold text-muted tabular-nums">{total ? `${acc}%` : "—"}</span>
                </div>
                <Bar value={acc} max={100} tone={acc >= 80 ? "success" : "brand"} className="h-1.5" />
              </div>
            );
          })}
        </div>
      </Card>

      <div className="mb-5">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "rules", label: "Qoidalar" },
            { value: "nouns", label: `Otlar (${NOUNS.length})` },
            { value: "adjs", label: `Sifatlar (${ADJECTIVES.length})` },
          ]}
        />
      </div>

      {tab === "rules" && <CaseRules />}

      {tab === "nouns" && (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <Chip active={gender === "all"} onClick={() => setGender("all")}>
              Hammasi
            </Chip>
            {(["m", "f", "n"] as Gender[]).map((g) => (
              <Chip key={g} active={gender === g} onClick={() => setGender(g)}>
                {GENDER_LABEL[g]}
              </Chip>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NOUNS.filter((x) => gender === "all" || x.gender === gender).map((x) => {
              const s = stat(`noun:${x.id}`);
              const total = s ? s.right + s.wrong : 0;
              return (
                <WordCard key={x.id} href={`/kelishiklar/${x.id}`} title={withStress(x.sg[0])} sub={x.uz} right={total ? `${Math.round((s!.right / total) * 100)}%` : undefined}>
                  <Badge tone={x.gender === "m" ? "info" : x.gender === "f" ? "danger" : "neutral"}>{GENDER_LABEL[x.gender]}</Badge>
                  {x.animate && <Badge tone="gold">jonli</Badge>}
                </WordCard>
              );
            })}
          </div>
        </>
      )}

      {tab === "adjs" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ADJECTIVES.map((x) => (
            <WordCard key={x.id} href={`/kelishiklar/${x.id}`} title={withStress(adjLemma(x))} sub={x.uz}>
              <Badge>{ADJ_TYPE_LABEL[x.type]}</Badge>
            </WordCard>
          ))}
        </div>
      )}
    </div>
  );
}

function WordCard({ href, title, sub, right, children }: { href: string; title: string; sub: string; right?: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-500/50"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-lg font-bold">{title}</span>
          <span className="truncate text-sm text-muted">{sub}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">{children}</div>
      </div>
      {right && <span className="text-sm font-bold text-muted tabular-nums">{right}</span>}
      <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
    </Link>
  );
}
