"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, BookmarkPlus, Check, Eye, EyeOff, Headphones, Lightbulb, Lock, Mic, RotateCcw } from "lucide-react";
import { Badge, Button, Card, cn, Notice, Ring, Skeleton, SpeakButton } from "@/components/ui";
import { LESSON_BY_ID, LESSONS, Lesson } from "@/lib/lessons";
import { lessonState } from "@/lib/lessonState";
import { similarity } from "@/lib/lessonExercises";
import { Achievement, completeLesson, useProgress } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { speechSupported, useSpeechRecognition } from "@/lib/useSpeech";
import { withStress } from "@/lib/vocab";
import Chat from "./Chat";
import Exercises from "./Exercises";

const STEPS = ["Dialog", "Gapirish", "So'zlar", "Grammatika", "Mashqlar", "Suhbat"] as const;

export default function LessonPlayer({ id }: { id: string }) {
  const p = useProgress();
  const lesson = LESSON_BY_ID[id];
  const index = LESSONS.findIndex((l) => l.id === id);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [result, setResult] = useState<{ xp: number; unlocked: Achievement[] } | null>(null);
  const saved = useRef(false);

  if (!p) return <Skeleton />;

  if (lessonState(p, index) === "locked") {
    return (
      <Card className="mx-auto max-w-lg py-12 text-center">
        <Lock className="mx-auto size-10 text-subtle" />
        <p className="mt-4 font-display text-xl font-bold">Bu dars hali yopiq</p>
        <p className="mt-1 text-sm text-muted">Avval {LESSONS[index - 1].n}-darsni tugating: «{LESSONS[index - 1].title}».</p>
        <Button href={`/darslar/${LESSONS[index - 1].id}`} className="mt-6">
          {LESSONS[index - 1].n}-darsga o&apos;tish
        </Button>
      </Card>
    );
  }

  function finish() {
    if (!saved.current) {
      saved.current = true;
      setResult(completeLesson(lesson.id, score ?? 0, lesson.words, Date.now()));
    }
    setStep(STEPS.length);
    window.scrollTo({ top: 0 });
  }

  const go = (s: number) => {
    setStep(s);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Sarlavha va qadamlar */}
      <div className="mb-6 flex items-center gap-3">
        <Link href="/darslar" aria-label="Darslarga qaytish" className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-muted">{lesson.n}-dars · A1</div>
          <h1 className="truncate font-display text-xl font-extrabold tracking-tight sm:text-2xl">
            <span aria-hidden>{lesson.emoji}</span> {lesson.title}
          </h1>
        </div>
      </div>

      {step < STEPS.length && (
        <nav aria-label="Dars qadamlari" className="mb-6">
          <ol className="grid grid-cols-6 gap-1.5">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  onClick={() => i <= step && go(i)}
                  disabled={i > step}
                  aria-current={i === step ? "step" : undefined}
                  className="group w-full text-left disabled:cursor-default"
                >
                  <span className={cn("block h-1.5 rounded-full transition", i < step ? "bg-brand-500" : i === step ? "bg-brand-300 dark:bg-brand-600" : "bg-surface-3")} />
                  <span className={cn("mt-1.5 hidden truncate text-[11px] font-semibold sm:block", i === step ? "text-fg" : "text-subtle")}>{s}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div key={step} className="animate-fade-up">
        {step === 0 && <DialogStep l={lesson} onNext={() => go(1)} />}
        {step === 1 && <SpeakStep l={lesson} onNext={() => go(2)} />}
        {step === 2 && <WordsStep l={lesson} onNext={() => go(3)} />}
        {step === 3 && <GrammarStep l={lesson} onNext={() => go(4)} />}
        {step === 4 && (
          <Exercises
            l={lesson}
            onDone={(s) => {
              setScore(s);
              go(5);
            }}
          />
        )}
        {step === 5 && <Chat l={lesson} onFinish={finish} />}
        {step === STEPS.length && (
          <DoneStep
            l={lesson}
            score={score ?? 0}
            result={result}
            onRestart={() => {
              saved.current = false;
              setScore(null);
              setResult(null);
              go(0);
            }}
          />
        )}
      </div>
    </div>
  );
}

// ---------------- Qadamlar ----------------

function StepIntro({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-display text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-1 text-muted">{text}</p>
    </div>
  );
}

function NextButton({ onClick, children = "Davom etish" }: { onClick: () => void; children?: React.ReactNode }) {
  return (
    <div className="mt-6 flex justify-end">
      <Button size="lg" onClick={onClick} iconRight={<ArrowRight className="size-5" />} className="w-full sm:w-auto">
        {children}
      </Button>
    </div>
  );
}

const clean = (s: string) => s.replace(/^\s*[—–-]\s*/, "");

function DialogStep({ l, onNext }: { l: Lesson; onNext: () => void }) {
  const [showUz, setShowUz] = useState(false);
  const speakers = [...new Set(l.dialog.map((d) => d.who))];
  return (
    <>
      <StepIntro title="Dialog" text={`${l.place}. Avval tinglang, so'ng tarjimasiz tushunishga harakat qiling. Maqsad: ${l.goal.toLowerCase()}.`} />
      <Card className="p-0 sm:p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3 sm:px-6">
          <Button variant="secondary" size="sm" icon={<Headphones className="size-4" />} onClick={() => speak(l.dialog.map((d) => clean(d.ru)).join(" "), 0.8)}>
            Butun dialog
          </Button>
          <Button variant="ghost" size="sm" icon={showUz ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowUz((v) => !v)}>
            {showUz ? "Tarjimani yashirish" : "Tarjimani ko'rsatish"}
          </Button>
        </div>
        <div className="space-y-3 px-4 py-5 sm:px-6">
          {l.dialog.map((d, i) => {
            const right = speakers.indexOf(d.who) % 2 === 1;
            return (
              <div key={i} className={cn("flex items-end gap-2", right && "flex-row-reverse")}>
                <div className={cn("max-w-[85%]", right && "text-right")}>
                  <div className="mb-1 px-1 text-[11px] font-semibold text-muted">{withStress(d.who)}</div>
                  <button
                    onClick={() => speak(d.ru)}
                    className={cn(
                      "group rounded-2xl px-4 py-3 text-left text-[17px] leading-relaxed transition hover:ring-2 hover:ring-brand-300",
                      right ? "rounded-br-md bg-gold-50/70 dark:bg-gold-400/[0.07]" : "rounded-bl-md bg-surface-2",
                    )}
                    title="Tinglash"
                  >
                    {withStress(d.ru)}
                    {showUz && <span className="mt-1 block text-sm text-muted">{d.uz}</span>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="border-t border-line px-5 py-3 text-xs text-subtle sm:px-6">Qatorni bossangiz, uni tinglaysiz.</p>
      </Card>
      <NextButton onClick={onNext} />
    </>
  );
}

function SpeakStep({ l, onNext }: { l: Lesson; onNext: () => void }) {
  const lines = l.dialog.filter((d) => d.ru.split(" ").length >= 2).slice(0, 5);
  const supported = speechSupported();
  const { listen, listening, error } = useSpeechRecognition();
  const [active, setActive] = useState<number | null>(null);
  const [results, setResults] = useState<Record<number, { said: string; score: number } | "self">>({});

  return (
    <>
      <StepIntro title="Gapiring" text="Har bir gapni tinglang va ovoz chiqarib takrorlang. Gapirish o'rganishning eng muhim qismi." />
      {!supported && (
        <div className="mb-4">
          <Notice tone="info">Brauzeringiz ovozni tanimaydi, shuning uchun gapni ovoz chiqarib ayting va «Aytdim» tugmasini bosing. Chrome yoki Edge'da talaffuzingiz avtomatik tekshiriladi.</Notice>
        </div>
      )}
      {error && (
        <div className="mb-4">
          <Notice>{error}</Notice>
        </div>
      )}
      <div className="space-y-3">
        {lines.map((d, i) => {
          const r = results[i];
          const good = r === "self" || (r && r.score >= 0.7);
          return (
            <Card key={i} className={cn("p-4 sm:p-5", r && (good ? "border-emerald-300 dark:border-emerald-500/40" : "border-amber-300 dark:border-amber-500/40"))}>
              <div className="flex items-center gap-3">
                <SpeakButton text={d.ru} />
                <div className="min-w-0 flex-1">
                  <div className="text-[17px] font-semibold">{withStress(d.ru)}</div>
                  <div className="text-sm text-muted">{d.uz}</div>
                </div>
                {supported ? (
                  <button
                    onClick={() => {
                      setActive(i);
                      listen((text) => setResults((rs) => ({ ...rs, [i]: { said: text, score: similarity(d.ru, text) } })), 1200);
                    }}
                    aria-label="Gapirish"
                    title="Bosing va gapiring"
                    className={cn(
                      "grid size-12 shrink-0 place-items-center rounded-full transition active:scale-95",
                      listening && active === i ? "animate-pulse bg-rose-500 text-white" : "bg-brand-600 text-white hover:bg-brand-700 dark:bg-brand-500 dark:text-brand-950",
                    )}
                  >
                    <Mic className="size-5" />
                  </button>
                ) : (
                  <Button variant={r ? "secondary" : "primary"} size="sm" onClick={() => setResults((rs) => ({ ...rs, [i]: "self" }))} icon={r ? <Check className="size-4" /> : undefined}>
                    Aytdim
                  </Button>
                )}
              </div>
              {r && r !== "self" && (
                <div className={cn("mt-3 rounded-xl px-3 py-2 text-sm", good ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300")}>
                  {good ? "Zo'r talaffuz! " : "Yana bir bor urinib ko'ring. "}
                  <span className="opacity-80">Eshitildi: «{r.said || "…"}»</span>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <NextButton onClick={onNext}>{Object.keys(results).length >= lines.length ? "Davom etish" : "O'tkazib, davom etish"}</NextButton>
    </>
  );
}

function WordsStep({ l, onNext }: { l: Lesson; onNext: () => void }) {
  return (
    <>
      <StepIntro title="Yangi so'zlar" text="Bu so'zlar dars oxirida kartochkalaringizga qo'shiladi va vaqti-vaqti bilan takrorlanadi." />
      <div className="grid gap-3 sm:grid-cols-2">
        {l.words.map((w) => (
          <Card key={w.ru} className="flex items-center gap-3 p-4 sm:p-4">
            <SpeakButton text={w.ru} size="sm" />
            <div className="min-w-0">
              <div className="font-semibold">{withStress(w.ru)}</div>
              <div className="text-sm text-muted">{w.uz}</div>
            </div>
          </Card>
        ))}
      </div>
      <NextButton onClick={onNext} />
    </>
  );
}

function GrammarStep({ l, onNext }: { l: Lesson; onNext: () => void }) {
  const g = l.grammar;
  return (
    <>
      <StepIntro title="Grammatika" text={g.title} />
      <Card>
        <p className="text-[15px] leading-relaxed text-fg-2">{withStress(g.explain)}</p>
        {g.table && (
          <div className="mt-5 divide-y divide-line overflow-hidden rounded-2xl border border-line">
            {g.table.map((r) => (
              <div key={r.ru} className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4">
                <span className="font-semibold sm:w-1/2">{withStress(r.ru)}</span>
                <span className="text-sm text-muted">{withStress(r.uz)}</span>
              </div>
            ))}
          </div>
        )}
        <div className="mt-5 space-y-2">
          {g.examples.map((e) => (
            <div key={e.ru} className="flex items-center gap-3 rounded-2xl bg-brand-50 p-3.5 dark:bg-brand-500/10">
              <Lightbulb className="size-4 shrink-0 text-brand-600 dark:text-brand-300" />
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{withStress(e.ru)}</div>
                <div className="text-sm text-muted">{e.uz}</div>
              </div>
              <SpeakButton text={e.ru} size="sm" />
            </div>
          ))}
        </div>
      </Card>
      <NextButton onClick={onNext}>Mashqlarga o&apos;tish</NextButton>
    </>
  );
}

function DoneStep({ l, score, result, onRestart }: { l: Lesson; score: number; result: { xp: number; unlocked: Achievement[] } | null; onRestart: () => void }) {
  const next = LESSONS.find((x) => x.n === l.n + 1);
  useEffect(() => {
    speak("Молодец!");
  }, []);
  return (
    <div className="space-y-5">
      <Card className="px-6 py-10 text-center">
        <div className="flex justify-center">
          <Ring value={score} max={100} size={136} stroke={12} tone={score >= 80 ? "success" : score >= 50 ? "warning" : "danger"}>
            <div>
              <div className="font-display text-3xl font-extrabold">{score}%</div>
              <div className="text-xs text-muted">mashqlar</div>
            </div>
          </Ring>
        </div>
        <h2 className="mt-6 font-display text-2xl font-extrabold tracking-tight">{l.n}-dars yakunlandi! 🎉</h2>
        <p className="mt-1 text-muted">Endi siz: {l.goal.toLowerCase()}.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {result && <Badge tone="gold">+{result.xp} XP</Badge>}
          <Badge tone="brand">
            <BookmarkPlus className="size-3.5" /> {l.words.length} so&apos;z kartochkalarga qo&apos;shildi
          </Badge>
        </div>
        {result?.unlocked.map((a) => (
          <div key={a.id} className="mx-auto mt-4 flex max-w-xs items-center gap-3 rounded-2xl bg-gold-50 p-3 text-left dark:bg-gold-400/10">
            <span className="text-2xl">{a.emoji}</span>
            <div>
              <div className="flex items-center gap-1 text-xs font-semibold text-gold-600 dark:text-gold-300">
                <Award className="size-3.5" /> Yangi yutuq
              </div>
              <div className="font-semibold">{a.title}</div>
            </div>
          </div>
        ))}
        <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={onRestart}>
            Qayta o&apos;tish
          </Button>
          <Button variant="secondary" href="/takrorlash">
            So&apos;zlarni takrorlash
          </Button>
          {next ? (
            <Button href={`/darslar/${next.id}`} iconRight={<ArrowRight className="size-4" />}>
              {next.n}-dars: {next.title}
            </Button>
          ) : (
            <Button href="/darslar">Barcha darslar</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
