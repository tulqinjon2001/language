"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Keyboard, Undo2, Volume2, X } from "lucide-react";
import CyrillicKeyboard from "@/components/CyrillicKeyboard";
import { Bar, Button, cn, Kbd } from "@/components/ui";
import { buildExercises, Exercise } from "@/lib/lessonExercises";
import type { Lesson } from "@/lib/lessons";
import { speak } from "@/lib/speech";
import { normalize } from "@/lib/verbDrill";
import { withStress } from "@/lib/vocab";

type Feedback = { ok: boolean; correct: string; explain?: string };

export default function Exercises({ l, onDone }: { l: Lesson; onDone: (score: number) => void }) {
  const items = useMemo(() => buildExercises(l), [l]);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState<Feedback | null>(null);

  const ex = items[i];

  function answer(f: Feedback) {
    setFb(f);
    if (f.ok) setRight((r) => r + 1);
  }

  function next() {
    setFb(null);
    if (i + 1 >= items.length) onDone(Math.round((right / items.length) * 100));
    else setI(i + 1);
  }

  useEffect(() => {
    if (!fb) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <Bar value={i} max={items.length} />
        <span className="shrink-0 text-xs font-semibold text-muted tabular-nums">
          {i + 1} / {items.length}
        </span>
      </div>

      <div key={i} className="animate-flip-in rounded-[28px] border border-line bg-surface p-6 shadow-lift sm:p-8">
        {ex.kind === "match" && <Match ex={ex} onAnswer={answer} locked={!!fb} />}
        {ex.kind === "listen" && <Listen ex={ex} onAnswer={answer} locked={!!fb} />}
        {ex.kind === "choice" && <Choice ex={ex} onAnswer={answer} locked={!!fb} />}
        {ex.kind === "order" && <Order ex={ex} onAnswer={answer} locked={!!fb} />}
        {ex.kind === "type" && <TypeIt ex={ex} onAnswer={answer} locked={!!fb} />}

        {fb && (
          <div className="mt-6 animate-fade-up space-y-4">
            <div className={cn("flex items-start gap-3 rounded-2xl p-4", fb.ok ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-rose-50 dark:bg-rose-500/10")}>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-white", fb.ok ? "bg-emerald-500" : "bg-rose-500")}>
                {fb.ok ? <Check className="size-4" strokeWidth={3} /> : <X className="size-4" strokeWidth={3} />}
              </span>
              <div className="min-w-0 flex-1">
                <div className={cn("font-semibold", fb.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300")}>{fb.ok ? "To'g'ri!" : "Noto'g'ri"}</div>
                {!fb.ok && fb.correct && (
                  <div className="mt-0.5">
                    To&apos;g&apos;ri javob: <span className="font-bold">{withStress(fb.correct)}</span>
                  </div>
                )}
                {fb.explain && <div className="mt-1 text-sm text-muted">{withStress(fb.explain)}</div>}
              </div>
            </div>
            <Button size="lg" block onClick={next} iconRight={<ArrowRight className="size-5" />}>
              {i + 1 < items.length ? "Davom etish" : "Natija"} <Kbd>Enter</Kbd>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

type Props<K extends Exercise["kind"]> = { ex: Extract<Exercise, { kind: K }>; onAnswer: (f: Feedback) => void; locked: boolean };

function Title({ children }: { children: React.ReactNode }) {
  return <p className="mb-5 text-center text-sm font-semibold text-muted">{children}</p>;
}

const optionCls = "flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-left font-semibold transition hover:border-brand-400 hover:bg-brand-50/50 active:scale-[0.98] disabled:pointer-events-none dark:hover:bg-brand-500/10";

function Options({ options, answer, onAnswer, locked, explain, ru }: { options: string[]; answer: string; onAnswer: (f: Feedback) => void; locked: boolean; explain?: string; ru?: boolean }) {
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) choose(options[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  function choose(o: string) {
    if (locked) return;
    setPicked(o);
    onAnswer({ ok: o === answer, correct: answer, explain });
  }
  return (
    <div className="grid gap-2.5">
      {options.map((o, k) => (
        <button
          key={o}
          disabled={locked}
          onClick={() => choose(o)}
          className={cn(
            optionCls,
            ru ? "text-lg" : "text-[15px]",
            locked && o === answer && "border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10",
            locked && picked === o && o !== answer && "border-rose-400 bg-rose-50 dark:bg-rose-500/10",
          )}
        >
          <span>{withStress(o)}</span>
          <span className="hidden sm:inline">
            <Kbd>{k + 1}</Kbd>
          </span>
        </button>
      ))}
    </div>
  );
}

function Choice({ ex, onAnswer, locked }: Props<"choice">) {
  return (
    <>
      <p className="mb-6 text-center font-display text-xl font-bold sm:text-2xl">{withStress(ex.q)}</p>
      <Options options={ex.options} answer={ex.answer} onAnswer={onAnswer} locked={locked} explain={ex.explain} ru />
    </>
  );
}

function Listen({ ex, onAnswer, locked }: Props<"listen">) {
  useEffect(() => {
    const t = setTimeout(() => speak(ex.ru), 250);
    return () => clearTimeout(t);
  }, [ex.ru]);
  return (
    <>
      <Title>Tinglang va ma&apos;nosini tanlang</Title>
      <div className="mb-6 flex flex-col items-center gap-3">
        <button
          onClick={() => speak(ex.ru)}
          aria-label="Qayta tinglash"
          className="grid size-20 place-items-center rounded-full bg-brand-600 text-white shadow-lift transition hover:bg-brand-700 active:scale-95 dark:bg-brand-500 dark:text-brand-950"
        >
          <Volume2 className="size-8" />
        </button>
        {locked && <div className="font-display text-xl font-bold">{withStress(ex.ru)}</div>}
      </div>
      <Options options={ex.options} answer={ex.answer} onAnswer={onAnswer} locked={locked} explain={locked ? undefined : undefined} />
    </>
  );
}

function Match({ ex, onAnswer, locked }: Props<"match">) {
  const left = ex.left;
  const rightCol = ex.right;
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const mistakes = useRef(0);

  function pickUz(uz: string) {
    if (!sel || locked) return;
    const pair = ex.pairs.find((p) => p.ru === sel)!;
    if (pair.uz === uz) {
      const nd = [...done, sel];
      setDone(nd);
      setSel(null);
      if (nd.length === ex.pairs.length) onAnswer({ ok: mistakes.current <= 1, correct: "", explain: mistakes.current ? `${mistakes.current} ta xato bilan` : "Hammasi to'g'ri!" });
    } else {
      mistakes.current++;
      setWrong(uz);
      setTimeout(() => setWrong(null), 500);
    }
  }

  const cell = "min-h-12 w-full rounded-xl border px-3 py-2 text-left text-[15px] font-semibold transition disabled:pointer-events-none";
  return (
    <>
      <Title>Juftini toping: avval ruscha so&apos;zni, keyin tarjimasini bosing</Title>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-2.5">
          {left.map((p) => {
            const ok = done.includes(p.ru);
            return (
              <button
                key={p.ru}
                disabled={ok}
                onClick={() => {
                  setSel(p.ru);
                  speak(p.ru);
                }}
                className={cn(
                  cell,
                  ok ? "border-emerald-300 bg-emerald-50 text-emerald-700 opacity-60 dark:bg-emerald-500/10 dark:text-emerald-300" : sel === p.ru ? "border-brand-500 bg-brand-50 dark:bg-brand-500/15" : "border-line hover:border-line-strong",
                )}
              >
                {withStress(p.ru)}
              </button>
            );
          })}
        </div>
        <div className="space-y-2.5">
          {rightCol.map((p) => {
            const ok = done.includes(p.ru);
            return (
              <button
                key={p.uz}
                disabled={ok}
                onClick={() => pickUz(p.uz)}
                className={cn(
                  cell,
                  "font-medium",
                  ok ? "border-emerald-300 bg-emerald-50 text-emerald-700 opacity-60 dark:bg-emerald-500/10 dark:text-emerald-300" : wrong === p.uz ? "animate-pulse border-rose-400 bg-rose-50 dark:bg-rose-500/10" : "border-line hover:border-line-strong",
                )}
              >
                {p.uz}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Order({ ex, onAnswer, locked }: Props<"order">) {
  const [picked, setPicked] = useState<number[]>([]);
  const built = picked.map((k) => ex.tokens[k]).join(" ");
  return (
    <>
      <Title>So&apos;zlardan gap tuzing</Title>
      {ex.uz && <p className="mb-5 text-center font-display text-xl font-bold">{ex.uz}</p>}
      <div className={cn("flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3", locked ? "border-line" : "border-line-strong")}>
        {picked.length === 0 && <span className="px-1 text-sm text-subtle">Quyidagi so&apos;zlarni tartib bilan bosing…</span>}
        {picked.map((k, j) => (
          <button
            key={j}
            disabled={locked}
            onClick={() => setPicked((ps) => ps.filter((_, x) => x !== j))}
            className="rounded-xl bg-brand-600 px-3 py-2 text-[16px] font-semibold text-white disabled:opacity-90 dark:bg-brand-500 dark:text-brand-950"
          >
            {withStress(ex.tokens[k])}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {ex.tokens.map((t, k) => (
          <button
            key={k}
            disabled={locked || picked.includes(k)}
            onClick={() => setPicked((ps) => [...ps, k])}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-[16px] font-semibold shadow-soft transition hover:border-brand-400 disabled:opacity-30"
          >
            {withStress(t)}
          </button>
        ))}
      </div>
      {!locked && (
        <div className="mt-6 flex gap-2.5">
          <Button variant="secondary" onClick={() => setPicked((ps) => ps.slice(0, -1))} disabled={!picked.length} icon={<Undo2 className="size-4" />}>
            Orqaga
          </Button>
          <Button
            block
            disabled={picked.length !== ex.tokens.length}
            onClick={() => {
              const ok = normalize(built) === normalize(ex.ru);
              onAnswer({ ok, correct: ex.ru });
              speak(ex.ru);
            }}
          >
            Tekshirish
          </Button>
        </div>
      )}
    </>
  );
}

function TypeIt({ ex, onAnswer, locked }: Props<"type">) {
  const [v, setV] = useState("");
  const [kb, setKb] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <>
      <Title>Ruschasini yozing</Title>
      <p className="mb-6 text-center font-display text-2xl font-bold">{ex.uz}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!v.trim() || locked) return;
          onAnswer({ ok: normalize(v) === normalize(ex.answer), correct: ex.answer });
          speak(ex.answer);
        }}
        className="space-y-3"
      >
        <div className="flex gap-2">
          <input
            ref={ref}
            value={v}
            onChange={(e) => setV(e.target.value)}
            disabled={locked}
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
            className={cn("grid size-12 shrink-0 place-items-center rounded-xl border transition", kb ? "border-brand-400 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "border-line text-muted hover:bg-surface-2")}
          >
            <Keyboard className="size-5" />
          </button>
        </div>
        {kb && !locked && <CyrillicKeyboard onKey={(ch) => setV((s) => s + ch)} onBackspace={() => setV((s) => s.slice(0, -1))} />}
        {!locked && (
          <Button type="submit" size="lg" block disabled={!v.trim()}>
            Tekshirish
          </Button>
        )}
      </form>
    </>
  );
}
