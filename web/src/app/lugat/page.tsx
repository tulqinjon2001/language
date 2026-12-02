"use client";

import { useState } from "react";
import { Search, SearchX, Trash2 } from "lucide-react";
import { Badge, Card, Chip, IconButton, PageHeader, Segmented, Skeleton, SpeakButton } from "@/components/ui";
import { allWords, Progress, removeCustomWord, useProgress } from "@/lib/progress";
import { formatInterval } from "@/lib/srs";
import { MY_TOPIC, plain, TOPICS, withStress, Word } from "@/lib/vocab";

type StatusKey = "new" | "learning" | "known" | "mastered";

function status(p: Progress, w: Word): { key: StatusKey; label: string; tone: "neutral" | "warning" | "brand" | "success" } {
  const c = p.cards[w.id];
  if (!c) return { key: "new", label: "Yangi", tone: "neutral" };
  if (c.interval >= 21) return { key: "mastered", label: "Mustahkam", tone: "success" };
  if (c.reps > 0) return { key: "known", label: formatInterval(c.interval), tone: "brand" };
  return { key: "learning", label: "O'rganilmoqda", tone: "warning" };
}

export default function Lugat() {
  const p = useProgress();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<string>("all");
  const [filter, setFilter] = useState<"all" | StatusKey>("all");

  if (!p) return <Skeleton />;

  const query = q.trim().toLowerCase();
  const words = allWords(p);
  const myCount = Object.keys(p.customWords).length;
  const counts = { new: 0, learning: 0, known: 0, mastered: 0 };
  words.forEach((w) => counts[status(p, w).key]++);

  const list = words.filter((w) => {
    if (topic !== "all" && w.topic !== topic) return false;
    if (filter !== "all" && status(p, w).key !== filter) return false;
    return !query || plain(w.ru).toLowerCase().includes(query) || w.uz.toLowerCase().includes(query);
  });

  return (
    <div className="animate-fade-up">
      <PageHeader title="Lug'at" description={`${words.length} ta so'z va ibora. Har birini tinglash mumkin.`} />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Count label="Yangi" value={counts.new} dot="bg-subtle" />
        <Count label="O'rganilmoqda" value={counts.learning} dot="bg-amber-500" />
        <Count label="Esda" value={counts.known} dot="bg-brand-500" />
        <Count label="Mustahkam" value={counts.mastered} dot="bg-emerald-500" />
      </div>

      <div className="sticky top-14 z-20 -mx-4 space-y-3 bg-bg/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Qidirish</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-subtle" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ruscha yoki o'zbekcha qidiring…"
              className="h-11 w-full rounded-xl border border-line bg-surface pr-4 pl-11 text-[15px] shadow-soft transition outline-none placeholder:text-subtle focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10"
            />
          </label>
          <div className="overflow-x-auto scrollbar-none">
            <Segmented
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "Hammasi" },
                { value: "new", label: "Yangi" },
                { value: "learning", label: "O'rganilmoqda" },
                { value: "mastered", label: "Mustahkam" },
              ]}
            />
          </div>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
          <Chip active={topic === "all"} onClick={() => setTopic("all")}>
            Barcha mavzular
          </Chip>
          {myCount > 0 && (
            <Chip active={topic === MY_TOPIC.id} onClick={() => setTopic(MY_TOPIC.id)}>
              {MY_TOPIC.emoji} {MY_TOPIC.title} <span className="opacity-60">{myCount}</span>
            </Chip>
          )}
          {TOPICS.map((t) => (
            <Chip key={t.id} active={topic === t.id} onClick={() => setTopic(t.id)}>
              {t.emoji} {t.title}
            </Chip>
          ))}
        </div>
      </div>

      <Card className="mt-2 divide-y divide-line p-0 sm:p-0">
        {list.length === 0 && (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <SearchX className="size-8 text-subtle" />
            <p className="mt-3 font-semibold">Hech narsa topilmadi</p>
            <p className="mt-1 text-sm text-muted">Boshqa so&apos;z yoki filtrni sinab ko&apos;ring.</p>
          </div>
        )}
        {list.map((w) => {
          const s = status(p, w);
          return (
            <div key={w.id} className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-surface-2/60 sm:px-5">
              <SpeakButton text={w.ru} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-[16px] font-semibold">{withStress(w.ru)}</span>
                  <span className="text-[15px] text-muted">{w.uz}</span>
                </div>
                {w.ex && (
                  <div className="mt-1 truncate text-sm text-subtle">
                    {withStress(w.ex.ru)} — {w.ex.uz}
                  </div>
                )}
              </div>
              <Badge tone={s.tone}>{s.label}</Badge>
              {w.topic === MY_TOPIC.id && (
                <IconButton label="Lug'atdan o'chirish" onClick={() => removeCustomWord(w.id)} className="hover:text-rose-600">
                  <Trash2 className="size-4" />
                </IconButton>
              )}
            </div>
          );
        })}
      </Card>
    </div>
  );
}

function Count({ label, value, dot }: { label: string; value: number; dot: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft">
      <div className="flex items-center gap-2 text-xs font-semibold text-muted">
        <span className={`size-2 rounded-full ${dot}`} /> {label}
      </div>
      <div className="mt-1 font-display text-2xl font-extrabold tabular-nums">{value}</div>
    </div>
  );
}
