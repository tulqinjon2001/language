"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight, Award, Eye, PartyPopper, RotateCcw, Sparkles, X } from "lucide-react";
import { Badge, Bar, Button, Card, cn, Kbd, Ring, Skeleton, SpeakButton, TopicIcon } from "@/components/ui";
import { Achievement, answerCard, Progress, updateSettings, useProgress, wordById } from "@/lib/progress";
import { buildQueue } from "@/lib/queue";
import { formatInterval, Grade, newCard, nextInterval } from "@/lib/srs";
import { speak } from "@/lib/speech";
import { TOPIC_BY_ID, TOPICS, withStress } from "@/lib/vocab";

export default function Review({ topic }: { topic?: string }) {
  const p = useProgress();
  if (!p) return <Skeleton />;
  const validTopic = topic && TOPIC_BY_ID[topic] ? topic : undefined;
  return <Session key={validTopic ?? "all"} p={p} topic={validTopic} />;
}

const GRADES: { g: Grade; label: string; key: string; cls: string }[] = [
  { g: 0, label: "Bilmadim", key: "1", cls: "text-rose-700 bg-rose-50 hover:bg-rose-100 ring-rose-200 dark:text-rose-300 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:ring-rose-500/25" },
  { g: 1, label: "Qiyin", key: "2", cls: "text-amber-700 bg-amber-50 hover:bg-amber-100 ring-amber-200 dark:text-amber-300 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 dark:ring-amber-500/25" },
  { g: 2, label: "Yaxshi", key: "3", cls: "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 ring-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:ring-emerald-500/25" },
  { g: 3, label: "Oson", key: "4", cls: "text-sky-700 bg-sky-50 hover:bg-sky-100 ring-sky-200 dark:text-sky-300 dark:bg-sky-500/10 dark:hover:bg-sky-500/20 dark:ring-sky-500/25" },
];

type Toast = { id: number; a: Achievement };

function Session({ p, topic }: { p: Progress; topic?: string }) {
  const [queue, setQueue] = useState<string[]>(() => buildQueue(p, Date.now(), topic));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState({ xp: 0, answered: 0, again: 0 });
  const [toasts, setToasts] = useState<Toast[]>([]);

  const id = queue[index];
  const word = id ? wordById(p, id) : undefined;
  const card = id ? p.cards[id] : undefined;
  const dir = p.settings.direction;
  const finished = index >= queue.length;

  useEffect(() => {
    if (!word || !p.settings.autoSpeak) return;
    if ((dir === "ru-uz" && !revealed) || (dir === "uz-ru" && revealed)) speak(word.ru);
  }, [word, revealed, dir, p.settings.autoSpeak]);

  const pushToast = useCallback((a: Achievement) => {
    const t = { id: Date.now() + Math.random(), a };
    setToasts((ts) => [...ts, t]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== t.id)), 4000);
  }, []);

  const grade = useCallback(
    (g: Grade) => {
      if (!id) return;
      const res = answerCard(id, g, Date.now());
      res.unlocked.forEach(pushToast);
      setResult((r) => ({ xp: r.xp + res.xp, answered: r.answered + 1, again: r.again + (g === 0 ? 1 : 0) }));
      if (g === 0) {
        setQueue((q) => {
          const nq = [...q];
          nq.splice(Math.min(nq.length, index + 4), 0, id);
          return nq;
        });
      }
      setRevealed(false);
      setIndex((i) => i + 1);
    },
    [id, index, pushToast],
  );

  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!revealed && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        const found = GRADES.find((x) => x.key === e.key);
        if (found) grade(found.g);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, grade, finished]);

  const topicInfo = topic ? TOPIC_BY_ID[topic] : undefined;

  if (queue.length === 0) {
    return (
      <div className="mx-auto max-w-2xl animate-fade-up space-y-6">
        <Card className="py-10 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
            <PartyPopper className="size-8" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
            {topic ? "Bu mavzuda yangi so'z qolmadi" : "Bugungi kartochkalar tugadi"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-muted">Yangi so&apos;zlar uchun mavzu tanlang yoki AI matn bilan o&apos;rganganlaringizni mustahkamlang.</p>
          <div className="mt-6 flex justify-center gap-2.5">
            <Button href="/" variant="secondary">
              Bosh sahifa
            </Button>
            <Button href="/matnlar" icon={<Sparkles className="size-4" />}>
              AI matn
            </Button>
          </div>
        </Card>
        <div>
          <h2 className="mb-3 font-display font-bold">Mavzu tanlang</h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {TOPICS.map((t) => (
              <Link
                key={t.id}
                href={`/takrorlash?mavzu=${t.id}`}
                className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-sm font-semibold shadow-soft transition hover:border-brand-300 dark:hover:border-brand-500/50"
              >
                <TopicIcon emoji={t.emoji} size="sm" /> {t.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const accuracy = result.answered ? Math.round(((result.answered - result.again) / result.answered) * 100) : 0;
    return (
      <div className="mx-auto max-w-xl animate-fade-up">
        <Card className="px-6 py-10 text-center sm:px-10">
          <Ring value={accuracy} max={100} size={136} stroke={12} tone={accuracy >= 80 ? "success" : accuracy >= 50 ? "warning" : "danger"}>
            <div>
              <div className="font-display text-3xl font-extrabold">{accuracy}%</div>
              <div className="text-xs text-muted">aniqlik</div>
            </div>
          </Ring>
          <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight">Sessiya yakunlandi!</h1>
          <p className="mt-1 text-muted">Takrorlash xotirani mustahkamlaydi. Ertaga yana keling.</p>
          <div className="mt-7 grid grid-cols-3 gap-3">
            <Summary value={`+${result.xp}`} label="XP" accent />
            <Summary value={result.answered} label="javob" />
            <Summary value={result.again} label="qayta" />
          </div>
          <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Button href="/" variant="secondary">
              Bosh sahifa
            </Button>
            <Button
              icon={<RotateCcw className="size-4" />}
              onClick={() => {
                setQueue(buildQueue(p, Date.now(), topic));
                setIndex(0);
                setResult({ xp: 0, answered: 0, again: 0 });
              }}
            >
              Yana mashq
            </Button>
          </div>
        </Card>
        <Toasts toasts={toasts} />
      </div>
    );
  }

  if (!word) return null;
  const isNew = !card || (card.reps === 0 && card.interval === 0 && card.lapses === 0);
  const base = card ?? newCard(0);
  const front = dir === "ru-uz" ? withStress(word.ru) : word.uz;
  const back = dir === "ru-uz" ? word.uz : withStress(word.ru);
  const t = TOPIC_BY_ID[word.topic];

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      {/* Yuqori panel */}
      <div className="flex items-center gap-3">
        <Link href="/" aria-label="Sessiyani tugatish" className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <X className="size-5" />
        </Link>
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-muted">
            <span className="truncate">{topicInfo ? `${topicInfo.emoji} ${topicInfo.title}` : "Kunlik takrorlash"}</span>
            <span className="tabular-nums">
              {index + 1} / {queue.length}
            </span>
          </div>
          <Bar value={index} max={queue.length} />
        </div>
        <Button
          variant="secondary"
          size="sm"
          aria-label="Kartochka yo'nalishini almashtirish"
          title="Yo'nalishni almashtirish"
          onClick={() => updateSettings({ direction: dir === "ru-uz" ? "uz-ru" : "ru-uz" })}
          className="shrink-0 text-xs"
        >
          {dir === "ru-uz" ? "RU" : "UZ"}
          <ArrowLeftRight className="size-3.5 text-muted" />
          {dir === "ru-uz" ? "UZ" : "RU"}
        </Button>
      </div>

      {/* Kartochka */}
      <div
        key={`${id}-${index}`}
        className="relative flex min-h-[340px] animate-flip-in flex-col rounded-[28px] border border-line bg-surface p-6 shadow-lift sm:min-h-[380px] sm:p-10"
      >
        <div className="flex items-center justify-between gap-2">
          <Badge>
            {t.emoji} {t.title}
          </Badge>
          {isNew && <Badge tone="brand">Yangi so&apos;z</Badge>}
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className={cn("font-display font-extrabold tracking-tight text-balance", dir === "ru-uz" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl")}>{front}</div>
          </div>
          {dir === "ru-uz" && <SpeakButton text={word.ru} size="lg" className="mt-5" />}

          {revealed ? (
            <div className="mt-6 w-full animate-fade-up border-t border-dashed border-line pt-6">
              <div className="flex items-center justify-center gap-3">
                <div className="font-display text-2xl font-bold text-brand-700 sm:text-3xl dark:text-brand-300">{back}</div>
                {dir === "uz-ru" && <SpeakButton text={word.ru} />}
              </div>
              {word.ex && (
                <div className="mx-auto mt-5 flex max-w-md items-start gap-3 rounded-2xl bg-surface-2 p-4 text-left">
                  <SpeakButton text={word.ex.ru} size="sm" />
                  <div>
                    <div className="font-semibold">{withStress(word.ex.ru)}</div>
                    <div className="mt-0.5 text-sm text-muted">{word.ex.uz}</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-8 text-sm text-subtle">{dir === "ru-uz" ? "Tarjimasini eslang" : "Ruschasini ovoz chiqarib ayting"}, so&apos;ng javobni oching</p>
          )}
        </div>
      </div>

      {/* Amallar */}
      {revealed ? (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {GRADES.map(({ g, label, key, cls }) => (
            <button
              key={g}
              onClick={() => grade(g)}
              className={cn("flex flex-col items-center gap-0.5 rounded-2xl py-3 ring-1 transition ring-inset active:scale-[0.97]", cls)}
            >
              <span className="text-[15px] font-bold">{label}</span>
              <span className="text-xs font-medium opacity-75">{formatInterval(nextInterval(base, g))}</span>
              <span className="mt-1 hidden sm:block">
                <Kbd>{key}</Kbd>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <Button size="lg" block onClick={() => setRevealed(true)} icon={<Eye className="size-5" />}>
          Javobni ko&apos;rsatish
          <span className="ml-1 hidden sm:inline">
            <Kbd>Probel</Kbd>
          </span>
        </Button>
      )}

      <Toasts toasts={toasts} />
    </div>
  );
}

function Summary({ value, label, accent }: { value: React.ReactNode; label: string; accent?: boolean }) {
  return (
    <div className={cn("rounded-2xl p-4", accent ? "bg-gold-50 dark:bg-gold-400/10" : "bg-surface-2")}>
      <div className={cn("font-display text-2xl font-extrabold tabular-nums", accent && "text-gold-600 dark:text-gold-300")}>{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}

function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-16 z-50 flex flex-col items-center gap-2 px-4 lg:top-6 lg:pl-64">
      {toasts.map(({ id, a }) => (
        <div key={id} className="flex animate-pop items-center gap-3 rounded-2xl border border-line bg-surface py-3 pr-5 pl-3 shadow-lift">
          <span className="grid size-10 place-items-center rounded-xl bg-gold-50 text-xl dark:bg-gold-400/15">{a.emoji}</span>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-600 dark:text-gold-300">
              <Award className="size-3.5" /> Yangi yutuq
            </div>
            <div className="font-semibold">{a.title}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
