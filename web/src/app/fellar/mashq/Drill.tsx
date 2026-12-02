"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Dumbbell, Keyboard, Lightbulb, RotateCcw, Target, X } from "lucide-react";
import CyrillicKeyboard from "@/components/CyrillicKeyboard";
import { Badge, Bar, Button, Card, Chip, cn, Kbd, PageHeader, Ring, Segmented, Skeleton, SpeakButton } from "@/components/ui";
import { Progress, recordVerbAnswer, useProgress } from "@/lib/progress";
import { buildDrill, isCorrect, Question, TENSE_LABEL } from "@/lib/verbDrill";
import { Tense, TENSES, VERB_BY_ID, VERBS } from "@/lib/verbs";
import { stripStress, withStress } from "@/lib/vocab";

type Pool = "all" | "weak" | "custom";
type Answer = { q: Question; given: string; ok: boolean };

export default function Drill() {
  const p = useProgress();
  const fel = useSearchParams().get("fel");
  if (!p) return <Skeleton />;
  const preset = fel && VERB_BY_ID[fel] ? fel : null;
  return <DrillInner key={preset ?? "all"} p={p} preset={preset} />;
}

function weakVerbIds(p: Progress): string[] {
  return Object.entries(p.verbStats)
    .filter(([, s]) => s.wrong > 0 && s.right / (s.right + s.wrong) < 0.8)
    .sort(([, a], [, b]) => b.wrong - a.wrong)
    .map(([id]) => id);
}

function DrillInner({ p, preset }: { p: Progress; preset: string | null }) {
  const [pool, setPool] = useState<Pool>(preset ? "custom" : "all");
  const [picked, setPicked] = useState<string[]>(preset ? [preset] : []);
  const [tenses, setTenses] = useState<Tense[]>(["present", "past", "future"]);
  const [count, setCount] = useState(preset ? 10 : 15);
  const [questions, setQuestions] = useState<Question[] | null>(null);

  const weak = weakVerbIds(p);

  function start(ids?: string[]) {
    const chosen = ids ?? (pool === "weak" ? weak : pool === "custom" ? picked : []);
    setQuestions(buildDrill(chosen, tenses, count));
  }

  if (questions) {
    return <Session key={questions[0]?.id ?? 0} questions={questions} onRestart={() => start()} onDrillIds={(ids) => start(ids)} onSetup={() => setQuestions(null)} />;
  }

  const canStart = tenses.length > 0 && (pool !== "custom" || picked.length > 0) && (pool !== "weak" || weak.length > 0);

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <PageHeader
        eyebrow={
          <Link href="/fellar" className="hover:text-fg">
            ← Fe&apos;llar
          </Link>
        }
        title="Fe'l mashqi"
        description="Shaxs, zamon va rodga qarab to'g'ri shaklni toping. Xatolaringiz AI matnlarda ham hisobga olinadi."
      />

      <Card className="space-y-6">
        <div>
          <div className="mb-2.5 text-sm font-semibold">Qaysi fe&apos;llar</div>
          <div className="flex flex-wrap gap-2">
            <Chip active={pool === "all"} onClick={() => setPool("all")}>
              Barcha fe&apos;llar ({VERBS.length})
            </Chip>
            <Chip active={pool === "weak"} onClick={() => setPool("weak")}>
              <Target className="size-4" /> Zaif fe&apos;llarim ({weak.length})
            </Chip>
            <Chip active={pool === "custom"} onClick={() => setPool("custom")}>
              O&apos;zim tanlayman {picked.length > 0 && `(${picked.length})`}
            </Chip>
          </div>
          {pool === "weak" && weak.length === 0 && <p className="mt-2 text-sm text-muted">Hali zaif fe&apos;l yo&apos;q. Avval umumiy mashq qiling.</p>}
          {pool === "custom" && (
            <div className="mt-3 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto rounded-2xl bg-surface-2 p-3">
              {VERBS.map((v) => {
                const on = picked.includes(v.id);
                return (
                  <button
                    key={v.id}
                    onClick={() => setPicked((ps) => (on ? ps.filter((x) => x !== v.id) : [...ps, v.id]))}
                    aria-pressed={on}
                    className={cn(
                      "rounded-lg px-2.5 py-1.5 text-sm font-medium transition",
                      on ? "bg-brand-600 text-white dark:bg-brand-400 dark:text-brand-950" : "bg-surface text-fg-2 ring-1 ring-line hover:ring-line-strong",
                    )}
                  >
                    {withStress(v.inf)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <div className="mb-2.5 text-sm font-semibold">Zamonlar</div>
          <div className="flex flex-wrap gap-2">
            {TENSES.map((t) => {
              const on = tenses.includes(t.id);
              return (
                <Chip key={t.id} active={on} onClick={() => setTenses((ts) => (on ? ts.filter((x) => x !== t.id) : [...ts, t.id]))}>
                  {on && <Check className="size-4" />} {t.label} zamon
                </Chip>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted">O&apos;tgan zamonda «u» ayol, erkak yoki narsa ekaniga qarab fe&apos;l o&apos;zgaradi. Bunga alohida savollar bor.</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold">Savollar soni</span>
          <Segmented value={count} onChange={setCount} options={[10, 15, 20, 30].map((n) => ({ value: n, label: n }))} />
        </div>

        <Button size="lg" block disabled={!canStart} onClick={() => start()} icon={<Dumbbell className="size-5" />}>
          Mashqni boshlash
        </Button>
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------

function Session({ questions, onRestart, onDrillIds, onSetup }: { questions: Question[]; onRestart: () => void; onDrillIds: (ids: string[]) => void; onSetup: () => void }) {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [current, setCurrent] = useState<Answer | null>(null);
  const [xp, setXp] = useState(0);
  const [kb, setKb] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = questions[index];
  const finished = index >= questions.length;

  useEffect(() => {
    if (q?.kind === "type" && !current) inputRef.current?.focus();
  }, [q, current]);

  function submit(given: string) {
    if (!q || current || !given.trim()) return;
    const ok = isCorrect(q, given);
    const tenseLabel = TENSE_LABEL[q.tense];
    const prompt = q.kind === "pronoun" ? `${q.form} → ?` : `${q.subject} ___ (${q.verb.inf}, ${tenseLabel})`;
    const gained = recordVerbAnswer(
      q.verb.id,
      ok,
      ok ? null : { ru: stripStress(prompt), yours: stripStress(given), correct: stripStress(q.answer), explanation: `Fe'l: ${stripStress(q.verb.inf)}, ${tenseLabel}. ${stripStress(q.rule)}` },
      Date.now(),
    );
    const a = { q, given, ok };
    setXp((x) => x + gained);
    setAnswers((as) => [...as, a]);
    setCurrent(a);
    if (ok && q.kind !== "pronoun") setTimeout(() => import("@/lib/speech").then((m) => m.speak(q.answer)), 50);
  }

  function next() {
    setCurrent(null);
    setInput("");
    setIndex((i) => i + 1);
  }

  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (current && e.key === "Enter") {
        e.preventDefault();
        next();
        return;
      }
      if (!current && q?.options && !(e.target instanceof HTMLInputElement)) {
        const n = Number(e.key);
        if (n >= 1 && n <= q.options.length) submit(q.options[n - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (finished) {
    const right = answers.filter((a) => a.ok).length;
    const acc = Math.round((right / answers.length) * 100);
    const wrong = answers.filter((a) => !a.ok);
    const wrongVerbIds = [...new Set(wrong.map((a) => a.q.verb.id))];
    return (
      <div className="mx-auto max-w-2xl animate-fade-up space-y-5">
        <Card className="px-6 py-10 text-center">
          <div className="flex justify-center">
            <Ring value={acc} max={100} size={136} stroke={12} tone={acc >= 80 ? "success" : acc >= 50 ? "warning" : "danger"}>
              <div>
                <div className="font-display text-3xl font-extrabold">{acc}%</div>
                <div className="text-xs text-muted">to&apos;g&apos;ri</div>
              </div>
            </Ring>
          </div>
          <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight">Mashq yakunlandi!</h1>
          <p className="mt-1 text-muted">
            {right} / {answers.length} to&apos;g&apos;ri · <span className="font-semibold text-gold-600 dark:text-gold-300">+{xp} XP</span>
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Button variant="secondary" onClick={onSetup}>
              Sozlamalar
            </Button>
            {wrongVerbIds.length > 0 && (
              <Button variant="secondary" icon={<Target className="size-4" />} onClick={() => onDrillIds(wrongVerbIds)}>
                Xatolar bo&apos;yicha
              </Button>
            )}
            <Button icon={<RotateCcw className="size-4" />} onClick={onRestart}>
              Yana mashq
            </Button>
          </div>
        </Card>

        {wrong.length > 0 && (
          <Card>
            <h2 className="font-display text-lg font-bold">Xatolarni ko&apos;rib chiqing</h2>
            <ul className="mt-3 divide-y divide-line">
              {wrong.map((a, i) => (
                <li key={i} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-muted">
                      {a.q.kind === "pronoun" ? withStress(a.q.form!) : withStress(a.q.subject)} · {withStress(a.q.verb.inf)} · {TENSE_LABEL[a.q.tense]}
                    </div>
                    <div className="mt-0.5">
                      <span className="text-rose-600 line-through dark:text-rose-400">{withStress(a.given)}</span>
                      <span className="mx-2 text-subtle">→</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">{withStress(a.q.answer)}</span>
                    </div>
                  </div>
                  <Link href={`/fellar/${a.q.verb.id}`} className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
                    Jadval
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    );
  }

  const isPast = q.tense === "past";

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={onSetup} aria-label="Mashqni to'xtatish" className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <X className="size-5" />
        </button>
        <div className="flex-1">
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted">
            <span>Fe&apos;l mashqi</span>
            <span className="tabular-nums">
              {index + 1} / {questions.length}
            </span>
          </div>
          <Bar value={index} max={questions.length} />
        </div>
        <Badge tone="gold">+{xp} XP</Badge>
      </div>

      <div key={q.id} className="animate-flip-in rounded-[28px] border border-line bg-surface p-6 shadow-lift sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={isPast ? "brand" : q.tense === "future" ? "info" : "neutral"}>{TENSE_LABEL[q.tense]}</Badge>
          <Badge>
            {withStress(q.verb.inf)} · {q.verb.uz}
          </Badge>
        </div>

        <div className="py-8 text-center">
          {q.kind === "pronoun" ? (
            <>
              <p className="text-sm text-muted">Bu shakl qaysi shaxsga tegishli?</p>
              <div className="mt-3 font-display text-4xl font-extrabold tracking-tight">{withStress(q.form!)}</div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">{q.kind === "gender" ? "Egaga mos o'tgan zamon shaklini tanlang" : "Fe'lning to'g'ri shaklini toping"}</p>
              <div className="mt-3 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                <span>{withStress(capital(q.subject))}</span>
                <span
                  className={cn(
                    "inline-block min-w-32 border-b-4 pb-1 text-center",
                    current ? (current.ok ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-rose-500 text-rose-600 dark:text-rose-400") : "border-dashed border-line-strong text-subtle",
                  )}
                >
                  {current ? withStress(current.ok ? q.answer : current.given) : "…"}
                </span>
              </div>
              {q.subjectNote && (
                <div className="mt-3">
                  <Badge tone={q.subjectNote === "ayol" ? "danger" : q.subjectNote === "erkak" ? "info" : "neutral"}>{q.subjectNote}</Badge>
                </div>
              )}
            </>
          )}
        </div>

        {/* Javob berish */}
        {!current && q.kind === "type" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
            className="space-y-3"
          >
            <div className="flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                lang="ru"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Ruscha yozing…"
                aria-label="Javob"
                className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-4 text-lg font-semibold transition outline-none placeholder:font-normal placeholder:text-subtle focus:border-brand-400 focus:bg-surface focus:ring-4 focus:ring-brand-500/10"
              />
              <button
                type="button"
                onClick={() => setKb((k) => !k)}
                aria-pressed={kb}
                aria-label="Kirill klaviaturasi"
                title="Kirill klaviaturasi"
                className={cn("grid size-12 shrink-0 place-items-center rounded-xl border transition", kb ? "border-brand-400 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "border-line text-muted hover:bg-surface-2")}
              >
                <Keyboard className="size-5" />
              </button>
            </div>
            {kb && <CyrillicKeyboard onKey={(ch) => setInput((s) => s + ch)} onBackspace={() => setInput((s) => s.slice(0, -1))} />}
            <Button type="submit" size="lg" block disabled={!input.trim()}>
              Tekshirish <Kbd>Enter</Kbd>
            </Button>
          </form>
        )}

        {!current && q.options && (
          <div className={cn("grid gap-2.5", q.options.length > 4 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
            {q.options.map((o, i) => (
              <button
                key={o}
                onClick={() => submit(o)}
                className="flex h-14 items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 text-left text-lg font-semibold transition hover:border-brand-400 hover:bg-brand-50/50 active:scale-[0.98] dark:hover:bg-brand-500/10"
              >
                <span>{withStress(o)}</span>
                <span className="hidden sm:inline">
                  <Kbd>{i + 1}</Kbd>
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Natija */}
        {current && (
          <div className="animate-fade-up space-y-4">
            <div
              className={cn(
                "flex items-start gap-3 rounded-2xl p-4",
                current.ok ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-rose-50 dark:bg-rose-500/10",
              )}
            >
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-white", current.ok ? "bg-emerald-500" : "bg-rose-500")}>
                {current.ok ? <Check className="size-4" strokeWidth={3} /> : <X className="size-4" strokeWidth={3} />}
              </span>
              <div className="min-w-0 flex-1">
                <div className={cn("font-semibold", current.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300")}>
                  {current.ok ? "To'g'ri!" : "Noto'g'ri"}
                </div>
                {!current.ok && (
                  <div className="mt-0.5">
                    To&apos;g&apos;ri javob: <span className="font-bold">{withStress(q.answer)}</span>
                  </div>
                )}
                <div className="mt-1 text-sm text-muted">{q.uz}</div>
              </div>
              {q.kind !== "pronoun" && <SpeakButton text={q.answer} size="sm" />}
            </div>
            <div className="flex gap-2.5 rounded-2xl bg-surface-2 p-4 text-sm">
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" />
              <span>{withStress(q.rule)}</span>
            </div>
            <Button size="lg" block onClick={next} iconRight={<ArrowRight className="size-5" />}>
              {index + 1 < questions.length ? "Keyingi" : "Natijalar"} <Kbd>Enter</Kbd>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

const capital = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
