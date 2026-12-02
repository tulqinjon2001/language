"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { ArrowLeft, ArrowRight, BookmarkPlus, CheckCircle2, Headphones, Lightbulb, MousePointerClick, RotateCcw, Sparkles, Target, X } from "lucide-react";
import type { CheckResult } from "@/app/api/tekshir/route";
import { Badge, Button, Card, cn, IconButton, Notice, Ring, scoreTone, SpeakButton } from "@/components/ui";
import { createText } from "@/lib/generate";
import { addWords, Progress, recordAttempt } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { findGloss, GlossItem, PracticeText } from "@/lib/texts";
import { withStress } from "@/lib/vocab";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; result: CheckResult; added: GlossItem[]; xp: number };

const clean = (line: string) => line.replace(/^\s*[—–-]\s*/, "");

export default function Practice({ text, p }: { text: PracticeText; p: Progress }) {
  const [translation, setTranslation] = useState("");
  const [open, setOpen] = useState<GlossItem | null>(null);
  const [peeked, setPeeked] = useState<GlossItem[]>([]);
  const [state, setState] = useState<State>({ kind: "idle" });

  function peek(g: GlossItem) {
    setOpen((cur) => (cur?.ru === g.ru ? null : g));
    setPeeked((ps) => (ps.some((x) => x.ru === g.ru) ? ps : [...ps, g]));
  }

  async function check() {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/tekshir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: { place: text.place, lines: text.lines, reference: text.reference, glossary: text.glossary.map(({ ru, uz }) => ({ ru, uz })) },
          translation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState({ kind: "error", message: data.error ?? "Xatolik yuz berdi." });
        return;
      }
      const result = data as CheckResult;
      const fromAi = text.glossary.filter((g) => result.unknownWords.includes(g.ru));
      const words = [...peeked, ...fromAi.filter((g) => !peeked.some((x) => x.ru === g.ru))];
      const now = Date.now();
      addWords(words.map((g) => ({ ru: g.ru, uz: g.uz })), now);
      const xp = recordAttempt(text.id, result.score, result.mistakes, now);
      setState({ kind: "done", result, added: words, xp });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setState({ kind: "error", message: "Internet yoki server bilan aloqa yo'q." });
    }
  }

  function reset() {
    setTranslation("");
    setPeeked([]);
    setOpen(null);
    setState({ kind: "idle" });
  }

  const done = state.kind === "done";

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/matnlar" aria-label="Matnlarga qaytish" className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-extrabold tracking-tight">
            <span aria-hidden>{text.emoji}</span> {text.place}
          </h1>
        </div>
        <Badge tone="brand">{text.level}</Badge>
        <Badge>
          <Sparkles className="size-3" /> AI
        </Badge>
      </div>

      {done && <ResultView state={state} text={text} p={p} translation={translation} onRetry={reset} />}

      {/* Dialog */}
      <Card className={cn("p-0 sm:p-0", done && "mt-5")}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5 sm:px-6">
          <span className="flex items-center gap-2 text-sm text-muted">
            <MousePointerClick className="size-4 shrink-0" />
            <span className="sm:hidden">So&apos;zni bosing</span>
            <span className="hidden sm:inline">Notanish so&apos;zni bosing: tarjimasi chiqadi</span>
          </span>
          <Button variant="secondary" size="sm" icon={<Headphones className="size-4" />} onClick={() => speak(text.lines.map(clean).join(" "), 0.8)}>
            Butun dialog
          </Button>
        </div>

        <div className="space-y-3 px-4 py-5 sm:px-6 sm:py-6">
          {text.lines.map((line, i) => {
            const right = i % 2 === 1;
            return (
              <div key={i} className={cn("flex items-end gap-2", right && "flex-row-reverse")}>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold",
                    right ? "bg-gold-100 text-gold-700 dark:bg-gold-400/15 dark:text-gold-300" : "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300",
                  )}
                >
                  {right ? "B" : "A"}
                </span>
                <div
                  className={cn(
                    "group relative max-w-[85%] rounded-2xl px-4 py-3 text-[17px] leading-relaxed",
                    right ? "rounded-br-md bg-gold-50/70 dark:bg-gold-400/[0.07]" : "rounded-bl-md bg-surface-2",
                  )}
                >
                  {clean(line)
                    .split(/([А-Яа-яЁё']+)/)
                    .map((tok, j) => {
                      const g = j % 2 === 1 ? findGloss(text, tok) : undefined;
                      if (!g) return <Fragment key={j}>{withStress(tok)}</Fragment>;
                      const seen = peeked.some((x) => x.ru === g.ru);
                      return (
                        <button
                          key={j}
                          onClick={() => peek(g)}
                          className={cn(
                            "rounded-md underline decoration-2 underline-offset-[5px] transition",
                            seen
                              ? "bg-gold-100/80 text-gold-700 decoration-gold-400 dark:bg-gold-400/15 dark:text-gold-200"
                              : "decoration-line-strong decoration-dotted hover:bg-brand-50 hover:decoration-brand-400 dark:hover:bg-brand-500/15",
                          )}
                        >
                          {withStress(tok)}
                        </button>
                      );
                    })}
                  <button
                    onClick={() => speak(clean(line))}
                    aria-label="Qatorni tinglash"
                    className={cn(
                      "absolute -bottom-2 grid size-7 place-items-center rounded-full border border-line bg-surface text-muted opacity-0 shadow-soft transition group-hover:opacity-100 hover:text-brand-600 focus-visible:opacity-100",
                      right ? "-left-2" : "-right-2",
                    )}
                  >
                    <Headphones className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {open && (
          <div className="mx-4 mb-4 flex animate-pop items-center gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-3 sm:mx-6 dark:border-gold-400/20 dark:bg-gold-400/10">
            <SpeakButton text={open.ru} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{withStress(open.ru)}</div>
              <div className="text-sm text-muted">{open.uz}</div>
            </div>
            <IconButton label="Yopish" onClick={() => setOpen(null)}>
              <X className="size-4" />
            </IconButton>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-subtle sm:px-6">
          <span>Matn va urg&apos;u belgilarini AI yozgan, ba&apos;zan xato bo&apos;lishi mumkin.</span>
          {peeked.length > 0 && !done && (
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-gold-600 dark:text-gold-300">
              <BookmarkPlus className="size-3.5" /> {peeked.length} so&apos;z lug&apos;atga
            </span>
          )}
        </div>
      </Card>

      {/* Tarjima */}
      {!done && (
        <Card className="mt-5">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <label htmlFor="tarjima" className="font-display text-lg font-bold">
              Sizning tarjimangiz
            </label>
            <span className="text-xs text-muted tabular-nums">{translation.length} / 3000</span>
          </div>
          <textarea
            id="tarjima"
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && translation.trim().length >= 3) check();
            }}
            rows={Math.max(6, text.lines.length + 1)}
            maxLength={3000}
            placeholder={"Har bir qatorni yangi qatordan yozing:\n— ...\n— ..."}
            className="w-full resize-y rounded-2xl border border-line bg-surface-2 p-4 text-[16px] leading-relaxed transition outline-none placeholder:text-subtle focus:border-brand-400 focus:bg-surface focus:ring-4 focus:ring-brand-500/10"
            disabled={state.kind === "loading"}
          />
          {state.kind === "error" && (
            <div className="mt-3">
              <Notice>{state.message}</Notice>
            </div>
          )}
          <div className="mt-4 flex flex-col-reverse items-center gap-3 sm:flex-row sm:justify-between">
            <span className="hidden text-xs text-muted sm:block">Ctrl + Enter: tekshirish</span>
            <Button size="lg" onClick={check} loading={state.kind === "loading"} disabled={translation.trim().length < 3} icon={state.kind !== "loading" && <Sparkles className="size-5" />} className="w-full sm:w-auto">
              {state.kind === "loading" ? "AI tekshiryapti…" : "Tekshirish"}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function ResultView({
  state,
  text,
  p,
  translation,
  onRetry,
}: {
  state: Extract<State, { kind: "done" }>;
  text: PracticeText;
  p: Progress;
  translation: string;
  onRetry: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { result, added, xp } = state;
  const tone = scoreTone(result.score);

  async function nextText() {
    setBusy(true);
    setError(null);
    try {
      const id = await createText(p, text.opts);
      router.push(`/matnlar/mashq?id=${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik yuz berdi.");
      setBusy(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-5">
      <Card className="flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
        <Ring value={result.score} max={100} size={112} stroke={10} tone={tone}>
          <div className="font-display text-3xl font-extrabold">{result.score}</div>
        </Ring>
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <Badge tone={tone}>{result.score >= 85 ? "A'lo" : result.score >= 60 ? "Yaxshi" : "Mashq kerak"}</Badge>
            <Badge tone="gold">+{xp} XP</Badge>
          </div>
          <p className="mt-2.5 text-[15px] leading-relaxed text-fg-2">{result.verdict}</p>
        </div>
      </Card>

      {result.mistakes.length > 0 && (
        <Card>
          <h2 className="font-display text-lg font-bold">Xatolar va izohlar</h2>
          <p className="text-sm text-muted">Bu xatolar keyingi matnlarda yana mashq qildiriladi.</p>
          <ol className="mt-4 space-y-3">
            {result.mistakes.map((m, i) => (
              <li key={i} className="rounded-2xl border border-line p-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold text-muted">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{m.ru}</div>
                    <div className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">
                      <div className="rounded-xl bg-rose-50 px-3 py-2 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                        <span className="text-xs font-semibold opacity-70">Siz: </span>
                        {m.yours ? <span className="line-through decoration-rose-400/60">{m.yours}</span> : <em>tarjima qilinmagan</em>}
                      </div>
                      <div className="rounded-xl bg-emerald-50 px-3 py-2 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                        <span className="text-xs font-semibold opacity-70">To&apos;g&apos;ri: </span>
                        <span className="font-semibold">{m.correct}</span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-muted">{m.explanation}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Card>
          <h3 className="text-xs font-bold tracking-wider text-muted uppercase">Sizning tarjimangiz</h3>
          <p className="mt-2 leading-relaxed whitespace-pre-line">{translation}</p>
        </Card>
        <Card className="border-emerald-200 dark:border-emerald-500/25">
          <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" /> To&apos;g&apos;ri tarjima
          </h3>
          <p className="mt-2 leading-relaxed whitespace-pre-line">{result.corrected}</p>
        </Card>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {(text.grammarNote || text.focus.length > 0) && (
          <Card>
            <h3 className="flex items-center gap-2 font-semibold">
              <Target className="size-4 text-brand-600 dark:text-brand-300" /> Bu matn nimani mashq qildirdi
            </h3>
            {text.focus.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm text-fg-2">
                {text.focus.map((f, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-400" /> {f}
                  </li>
                ))}
              </ul>
            )}
            {text.grammarNote && (
              <div className="mt-4 flex gap-2.5 rounded-2xl bg-brand-50 p-3.5 text-sm dark:bg-brand-500/10">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" />
                <span>{withStress(text.grammarNote)}</span>
              </div>
            )}
          </Card>
        )}
        <Card>
          <h3 className="flex items-center gap-2 font-semibold">
            <BookmarkPlus className="size-4 text-gold-500" /> Lug&apos;atga qo&apos;shildi
            <Badge tone="gold" className="ml-auto">
              {added.length}
            </Badge>
          </h3>
          {added.length > 0 ? (
            <>
              <ul className="mt-3 space-y-1.5">
                {added.map((g) => (
                  <li key={g.ru} className="flex items-center gap-2.5 rounded-xl bg-surface-2 px-3 py-2 text-sm">
                    <span className="font-semibold">{withStress(g.ru)}</span>
                    <span className="truncate text-muted">{g.uz}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">Bugungi kartochkalarga qo&apos;shildi.</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Matndagi barcha so&apos;zlarni bildingiz. Zo&apos;r! 🎉</p>
          )}
        </Card>
      </div>

      {error && <Notice>{error}</Notice>}

      <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
        <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={onRetry}>
          Qayta tarjima
        </Button>
        {added.length > 0 && (
          <Button variant="secondary" href="/takrorlash">
            So&apos;zlarni takrorlash
          </Button>
        )}
        <Button onClick={nextText} loading={busy} iconRight={!busy && <ArrowRight className="size-4" />}>
          {busy ? "AI yozmoqda…" : "Keyingi matn"}
        </Button>
      </div>
    </div>
  );
}
