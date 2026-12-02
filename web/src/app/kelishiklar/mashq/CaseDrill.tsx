"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Dumbbell, Keyboard, Lightbulb, RotateCcw, Target, X } from "lucide-react";
import { caseColor } from "@/components/CaseRules";
import CyrillicKeyboard from "@/components/CyrillicKeyboard";
import { Badge, Bar, Button, Card, Chip, cn, Kbd, PageHeader, Ring, Segmented, Skeleton, SpeakButton } from "@/components/ui";
import { buildCaseDrill, CaseQuestion } from "@/lib/caseDrill";
import { CASE_BY_ID, CASE_INDEX, CaseId, CASES, NOUN_BY_ID, Num } from "@/lib/cases";
import { Progress, recordCaseAnswer, useProgress } from "@/lib/progress";
import { normalize } from "@/lib/verbDrill";
import { stripStress, withStress } from "@/lib/vocab";

type Answer = { q: CaseQuestion; given: string; ok: boolean };

export default function CaseDrill() {
  const p = useProgress();
  const sp = useSearchParams();
  if (!p) return <Skeleton />;
  const ot = sp.get("ot");
  const noun = ot && NOUN_BY_ID[ot] ? ot : null;
  return <Setup key={`${noun}-${sp.get("sifat")}`} p={p} noun={noun} withAdjDefault={sp.get("sifat") === "1"} />;
}

function weakCases(p: Progress): CaseId[] {
  return CASES.filter((c) => {
    const s = p.caseStats[`case:${c.id}`];
    return s && s.wrong > 0 && s.right / (s.right + s.wrong) < 0.8;
  }).map((c) => c.id);
}

function Setup({ p, noun, withAdjDefault }: { p: Progress; noun: string | null; withAdjDefault: boolean }) {
  const [withAdj, setWithAdj] = useState(withAdjDefault);
  const [cases, setCases] = useState<CaseId[]>(CASES.map((c) => c.id));
  const [nums, setNums] = useState<Num[]>(["sg", "pl"]);
  const [count, setCount] = useState(noun ? 10 : 15);
  const [questions, setQuestions] = useState<CaseQuestion[] | null>(null);
  const weak = weakCases(p);

  function start(override?: CaseId[]) {
    setQuestions(buildCaseDrill({ cases: override ?? cases, withAdj, numbers: nums, nounIds: noun ? [noun] : undefined }, count));
  }

  if (questions) {
    return <Session key={questions[0]?.id ?? 0} questions={questions} onRestart={() => start()} onWeak={(cs) => start(cs)} onSetup={() => setQuestions(null)} />;
  }

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <PageHeader
        eyebrow={
          <Link href="/kelishiklar" className="hover:text-fg">
            ← Kelishiklar
          </Link>
        }
        title="Kelishik mashqi"
        description={noun ? `«${stripStress(NOUN_BY_ID[noun].sg[0])}» so'zi bilan jumlalar.` : "Jumlaga mos shaklni toping: ot yoki sifat + ot. Xatolaringiz AI matnlarda ham hisobga olinadi."}
      />
      <Card className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold">Nima mashq qilinsin</span>
          <Segmented
            value={withAdj}
            onChange={setWithAdj}
            options={[
              { value: false, label: "Faqat otlar" },
              { value: true, label: "Sifat + ot" },
            ]}
          />
        </div>

        <div>
          <div className="mb-2.5 flex items-baseline justify-between">
            <span className="text-sm font-semibold">Kelishiklar</span>
            {weak.length > 0 && (
              <button onClick={() => setCases(weak)} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">
                <Target className="size-3.5" /> Zaif kelishiklarim ({weak.length})
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {CASES.map((c) => {
              const on = cases.includes(c.id);
              return (
                <Chip key={c.id} active={on} onClick={() => setCases((cs) => (on ? cs.filter((x) => x !== c.id) : [...cs, c.id]))}>
                  {on && <Check className="size-4" />} {c.uz}
                </Chip>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold">Son</span>
          <div className="flex gap-2">
            {(["sg", "pl"] as Num[]).map((x) => {
              const on = nums.includes(x);
              return (
                <Chip key={x} active={on} onClick={() => setNums((ns) => (on ? ns.filter((y) => y !== x) : [...ns, x]))}>
                  {on && <Check className="size-4" />} {x === "sg" ? "Birlik" : "Ko'plik"}
                </Chip>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold">Savollar soni</span>
          <Segmented value={count} onChange={setCount} options={[10, 15, 20, 30].map((x) => ({ value: x, label: x }))} />
        </div>

        <Button size="lg" block disabled={!cases.length || !nums.length} onClick={() => start()} icon={<Dumbbell className="size-5" />}>
          Mashqni boshlash
        </Button>
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------

function Session({ questions, onRestart, onWeak, onSetup }: { questions: CaseQuestion[]; onRestart: () => void; onWeak: (cs: CaseId[]) => void; onSetup: () => void }) {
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
    const ok = normalize(given) === normalize(q.answer);
    const c = CASE_BY_ID[q.caseId];
    const gained = recordCaseAnswer(
      q.caseId,
      q.noun.id,
      ok,
      ok
        ? null
        : {
            ru: stripStress(`${q.before}___${q.after}`),
            yours: stripStress(given),
            correct: stripStress(q.filled),
            explanation: `${c.uz} (${stripStress(c.ru)}), ${q.num === "sg" ? "birlik" : "ko'plik"}. ${stripStress(q.rule)}`,
          },
      Date.now(),
    );
    setXp((x) => x + gained);
    const a = { q, given, ok };
    setAnswers((as) => [...as, a]);
    setCurrent(a);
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
        const k = Number(e.key);
        if (k >= 1 && k <= q.options.length) submit(q.options[k - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (finished) {
    const right = answers.filter((a) => a.ok).length;
    const acc = Math.round((right / answers.length) * 100);
    const wrong = answers.filter((a) => !a.ok);
    const wrongCases = [...new Set(wrong.map((a) => a.q.caseId))];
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
            {wrongCases.length > 0 && (
              <Button variant="secondary" icon={<Target className="size-4" />} onClick={() => onWeak(wrongCases)}>
                Xato kelishiklar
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
                <li key={i} className="py-3">
                  <div className="text-sm text-muted">
                    {withStress(a.q.before)}
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">{withStress(a.q.filled)}</span>
                    {withStress(a.q.after)}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-rose-600 line-through dark:text-rose-400">{withStress(a.given)}</span>
                    <span className="text-subtle">→</span>
                    <span className="font-semibold">{a.q.kind === "which" ? a.q.answer : withStress(a.q.filled)}</span>
                    <Badge className={caseColor(CASE_INDEX[a.q.caseId])}>{CASE_BY_ID[a.q.caseId].short}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    );
  }

  const ci = CASE_INDEX[q.caseId];
  const showFilled = q.kind === "which" || !!current;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={onSetup} aria-label="Mashqni to'xtatish" className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <X className="size-5" />
        </button>
        <div className="flex-1">
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted">
            <span>Kelishik mashqi</span>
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
          {q.kind !== "which" && <Badge className={caseColor(ci)}>{CASE_BY_ID[q.caseId].uz}</Badge>}
          <Badge>{q.num === "sg" ? "birlik" : "ko'plik"}</Badge>
          <Badge>
            {withStress(q.base)} · {q.adj ? `${q.adj.uz.split(",")[0]} ` : ""}
            {q.num === "pl" ? `${q.noun.uz}lar` : q.noun.uz}
          </Badge>
        </div>

        <div className="py-8 text-center">
          <p className="text-sm text-muted">{q.kind === "which" ? "Ajratilgan so'z qaysi kelishikda?" : "Qavsdagi so'zni jumlaga moslang"}</p>
          <p className="mt-4 font-display text-2xl leading-relaxed font-bold sm:text-3xl">
            {withStress(q.before)}
            <span
              className={cn(
                "inline-block border-b-4 px-1 pb-0.5",
                q.kind === "which" && !current && "border-brand-400 text-brand-700 dark:text-brand-300",
                current && (current.ok ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-rose-500 text-rose-600 dark:text-rose-400"),
                !showFilled && "min-w-28 border-dashed border-line-strong text-subtle",
              )}
            >
              {showFilled ? withStress(q.kind === "which" || current?.ok ? q.filled : current!.given) : "…"}
            </span>
            {withStress(q.after)}
          </p>
          {q.kind !== "which" && !current && <p className="mt-2 text-sm text-muted">({withStress(q.base)})</p>}
        </div>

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
                placeholder={q.adj ? "Ikkala so'zni yozing…" : "Ruscha yozing…"}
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
          <div className={cn("grid gap-2.5", q.kind === "which" ? "sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2")}>
            {q.options.map((o, i) => (
              <button
                key={o}
                onClick={() => submit(o)}
                className="flex min-h-14 items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-2.5 text-left font-semibold transition hover:border-brand-400 hover:bg-brand-50/50 active:scale-[0.98] dark:hover:bg-brand-500/10"
              >
                <span className={q.kind === "which" ? "text-[15px]" : "text-lg"}>{withStress(o)}</span>
                <span className="hidden sm:inline">
                  <Kbd>{i + 1}</Kbd>
                </span>
              </button>
            ))}
          </div>
        )}

        {current && (
          <div className="animate-fade-up space-y-4">
            <div className={cn("flex items-start gap-3 rounded-2xl p-4", current.ok ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-rose-50 dark:bg-rose-500/10")}>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-white", current.ok ? "bg-emerald-500" : "bg-rose-500")}>
                {current.ok ? <Check className="size-4" strokeWidth={3} /> : <X className="size-4" strokeWidth={3} />}
              </span>
              <div className="min-w-0 flex-1">
                <div className={cn("font-semibold", current.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300")}>
                  {current.ok ? "To'g'ri!" : "Noto'g'ri"}
                </div>
                {!current.ok && (
                  <div className="mt-0.5">
                    To&apos;g&apos;ri javob: <span className="font-bold">{q.kind === "which" ? q.answer : withStress(q.filled)}</span>
                  </div>
                )}
                <div className="mt-1 text-sm text-muted">{q.uz}</div>
              </div>
              <SpeakButton text={`${q.before}${q.filled}${q.after}`} size="sm" />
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
