"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check, ChevronDown, Clock, GraduationCap, Headphones, RotateCcw, Route, Sparkles, Target, Volume2, X } from "lucide-react";
import { Badge, Bar, Button, Card, cn, PageHeader, Skeleton } from "@/components/ui";
import { LEVEL_INFO, LEVELS_ORDER, levelFrom, PASS_MARK, Placement, PQuestion, questionsFor, shuffle, Skill, SKILL_LABEL, TestLevel } from "@/lib/placement";
import { savePlacement, useProgress } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { withStress } from "@/lib/vocab";

type Shown = PQuestion & { shuffled: string[] };
type Answer = { q: PQuestion; given: string | null; ok: boolean };
type Phase = { kind: "intro" } | { kind: "run" } | { kind: "result"; level: Placement; scores: Partial<Record<TestLevel, number>>; answers: Answer[] };

function block(level: TestLevel): Shown[] {
  return shuffle(questionsFor(level)).map((x) => ({ ...x, shuffled: shuffle(x.options) }));
}

export default function Daraja() {
  const p = useProgress();
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [levelIdx, setLevelIdx] = useState(0);
  const [qs, setQs] = useState<Shown[]>([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [scores, setScores] = useState<Partial<Record<TestLevel, number>>>({});
  const [picked, setPicked] = useState<string | null>(null);

  const cur = qs[i];

  useEffect(() => {
    if (phase.kind === "run" && cur?.skill === "listening") {
      const t = setTimeout(() => speak(cur.ru!), 300);
      return () => clearTimeout(t);
    }
  }, [phase.kind, cur]);

  if (!p) return <Skeleton />;

  function start() {
    setLevelIdx(0);
    setQs(block("A1"));
    setI(0);
    setAnswers([]);
    setScores({});
    setPicked(null);
    setPhase({ kind: "run" });
  }

  function choose(given: string | null) {
    if (!cur || picked !== null) return;
    setPicked(given ?? "");
    const ok = given === cur.answer;
    const all = [...answers, { q: cur, given, ok }];
    setAnswers(all);

    setTimeout(() => {
      setPicked(null);
      if (i + 1 < qs.length) {
        setI(i + 1);
        return;
      }
      // blok tugadi
      const level = LEVELS_ORDER[levelIdx];
      const right = all.filter((a) => a.q.level === level && a.ok).length;
      const nextScores = { ...scores, [level]: right };
      setScores(nextScores);
      if (right >= PASS_MARK && levelIdx + 1 < LEVELS_ORDER.length) {
        const nl = levelIdx + 1;
        setLevelIdx(nl);
        setQs(block(LEVELS_ORDER[nl]));
        setI(0);
      } else {
        const result = levelFrom(nextScores);
        savePlacement(result, nextScores, Date.now());
        setPhase({ kind: "result", level: result, scores: nextScores, answers: all });
        window.scrollTo({ top: 0 });
      }
    }, 350);
  }

  // ---------------- Kirish ----------------
  if (phase.kind === "intro") {
    const prev = p.placement;
    return (
      <div className="mx-auto max-w-2xl animate-fade-up">
        <PageHeader title="Darajani aniqlash" description="Rus tilini qanchalik bilishingizni 5–7 daqiqada aniqlaymiz va o'qishni shunga moslaymiz." />
        <Card>
          <div className="grid gap-3 sm:grid-cols-3">
            <Feature icon={<Clock className="size-5" />} title="5–7 daqiqa" text="Ko'pi bilan 24 ta savol" />
            <Feature icon={<Target className="size-5" />} title="Moslashuvchan" text="A1 dan boshlab, bilganingizcha yuqoriga" />
            <Feature icon={<Headphones className="size-5" />} title="3 ko'nikma" text="Grammatika, lug'at, tinglash" />
          </div>
          <ul className="mt-6 space-y-2 text-sm text-fg-2">
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" /> Har bir darajada 6 ta savol. {PASS_MARK} tasiga to&apos;g&apos;ri javob bersangiz, keyingi darajaga o&apos;tasiz.
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" /> Bilmasangiz, taxmin qilmang: «Bilmayman» tugmasini bosing. Natija aniqroq chiqadi.
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" /> Natijaga qarab darslar ochiladi va AI matnlar darajangizga moslanadi.
            </li>
          </ul>
          {prev && (
            <div className="mt-6 rounded-2xl bg-surface-2 p-4 text-sm">
              Oldingi natijangiz: <span className="font-bold">{LEVEL_INFO[prev.level].title}</span>
              <span className="text-muted"> · {new Date(prev.at).toLocaleDateString("uz-UZ", { day: "numeric", month: "long" })}</span>
            </div>
          )}
          <Button size="lg" block className="mt-6" onClick={start} iconRight={<ArrowRight className="size-5" />}>
            {prev ? "Testni qayta topshirish" : "Testni boshlash"}
          </Button>
        </Card>
      </div>
    );
  }

  // ---------------- Natija ----------------
  if (phase.kind === "result") {
    const info = LEVEL_INFO[phase.level];
    const skills = (["grammar", "vocab", "listening"] as Skill[]).map((s) => {
      const list = phase.answers.filter((a) => a.q.skill === s);
      return { s, right: list.filter((a) => a.ok).length, total: list.length };
    });
    return (
      <div className="mx-auto max-w-2xl animate-fade-up space-y-5">
        <Card className="relative overflow-hidden px-6 py-10 text-center">
          <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-brand-300/20 blur-3xl" />
          <div className="relative">
            <div className="text-sm font-semibold text-muted">Sizning darajangiz</div>
            <div className="mx-auto mt-4 grid size-28 place-items-center rounded-[32px] bg-gradient-to-br from-brand-400 to-brand-700 font-display text-4xl font-extrabold text-white shadow-lift">
              {phase.level === "A0" ? "A0" : phase.level}
            </div>
            <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight">{info.title}</h1>
            <p className="mx-auto mt-2 max-w-md text-muted">{info.desc}</p>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-bold">Darajalar bo&apos;yicha</h2>
          <div className="mt-4 space-y-3">
            {LEVELS_ORDER.map((l) => {
              const sc = phase.scores[l];
              return (
                <div key={l} className="flex items-center gap-3">
                  <span className="w-8 text-sm font-bold">{l}</span>
                  <Bar value={sc ?? 0} max={6} tone={sc !== undefined && sc >= PASS_MARK ? "success" : "brand"} className="h-2.5" />
                  <span className="w-20 shrink-0 text-right text-sm text-muted tabular-nums">{sc === undefined ? "—" : `${sc} / 6`}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {skills.map(({ s, right, total }) => (
              <div key={s} className="rounded-2xl bg-surface-2 p-3 text-center">
                <div className="text-xs font-semibold text-muted">{SKILL_LABEL[s]}</div>
                <div className="mt-1 font-display text-lg font-extrabold tabular-nums">{total ? `${right}/${total}` : "—"}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-bold">Keyingi qadam</h2>
          <p className="mt-1 text-sm text-muted">{info.next}</p>
          {phase.level !== "A0" && (
            <p className="mt-3 flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
              <Check className="size-4" /> Barcha A1 darslari ochildi.
            </p>
          )}
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {phase.level === "A0" && (
              <Button href="/darslar/salom" icon={<Route className="size-4" />}>
                1-darsni boshlash
              </Button>
            )}
            {phase.level === "A1" && (
              <>
                <Button href="/darslar" icon={<Route className="size-4" />}>
                  Darslar
                </Button>
                <Button href="/fellar" variant="secondary" icon={<GraduationCap className="size-4" />}>
                  Fe&apos;llar
                </Button>
              </>
            )}
            {(phase.level === "A2" || phase.level === "B1" || phase.level === "B2") && (
              <>
                <Button href="/matnlar" icon={<Sparkles className="size-4" />}>
                  AI matnlar ({phase.level})
                </Button>
                <Button href="/grammatika" variant="secondary" icon={<GraduationCap className="size-4" />}>
                  Grammatika
                </Button>
              </>
            )}
            <Button href="/takrorlash" variant="secondary" icon={<BookOpen className="size-4" />}>
              Kartochkalar
            </Button>
          </div>
        </Card>

        <Review answers={phase.answers} />

        <div className="flex justify-center">
          <Button variant="ghost" icon={<RotateCcw className="size-4" />} onClick={start}>
            Testni qayta topshirish
          </Button>
        </div>
      </div>
    );
  }

  // ---------------- Savollar ----------------
  const level = LEVELS_ORDER[levelIdx];
  const parts = cur.ru?.split("___");
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={() => setPhase({ kind: "intro" })} aria-label="Testni to'xtatish" className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <X className="size-5" />
        </button>
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-muted">
            <span>
              {levelIdx + 1}-bosqich · {level}
            </span>
            <span className="tabular-nums">
              {i + 1} / {qs.length}
            </span>
          </div>
          <div className="flex gap-1.5">
            {LEVELS_ORDER.map((l, k) => (
              <span key={l} className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                <span
                  className="block h-full rounded-full bg-brand-500 transition-[width] duration-500"
                  style={{ width: k < levelIdx ? "100%" : k === levelIdx ? `${(i / qs.length) * 100}%` : "0%" }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div key={cur.id} className="animate-flip-in rounded-[28px] border border-line bg-surface p-6 shadow-lift sm:p-8">
        <div className="flex justify-center">
          <Badge>{SKILL_LABEL[cur.skill]}</Badge>
        </div>
        <p className="mt-4 text-center text-sm font-semibold text-muted">{cur.prompt}</p>

        {cur.skill === "listening" ? (
          <div className="my-6 flex justify-center">
            <button
              onClick={() => speak(cur.ru!)}
              aria-label="Qayta tinglash"
              className="grid size-20 place-items-center rounded-full bg-brand-600 text-white shadow-lift transition hover:bg-brand-700 active:scale-95 dark:bg-brand-500 dark:text-brand-950"
            >
              <Volume2 className="size-8" />
            </button>
          </div>
        ) : parts ? (
          <p className="my-6 text-center font-display text-2xl leading-relaxed font-bold sm:text-3xl">
            {withStress(parts[0])}
            <span className="mx-1 inline-block min-w-20 border-b-4 border-dashed border-line-strong align-baseline">&nbsp;</span>
            {withStress(parts[1] ?? "")}
          </p>
        ) : (
          <div className="my-4" />
        )}

        <div className="grid gap-2.5 sm:grid-cols-2">
          {cur.shuffled.map((o) => (
            <button
              key={o}
              disabled={picked !== null}
              onClick={() => choose(o)}
              className={cn(
                "flex min-h-14 items-center rounded-2xl border px-4 py-3 text-left font-semibold transition hover:border-brand-400 hover:bg-brand-50/50 active:scale-[0.98] disabled:pointer-events-none dark:hover:bg-brand-500/10",
                cur.skill === "listening" ? "text-[15px]" : "text-lg",
                picked === o ? "border-brand-500 bg-brand-50 dark:bg-brand-500/15" : "border-line bg-surface",
              )}
            >
              {withStress(o)}
            </button>
          ))}
        </div>
        <div className="mt-4 flex justify-center">
          <button onClick={() => choose(null)} disabled={picked !== null} className="rounded-lg px-3 py-1.5 text-sm font-semibold text-muted transition hover:bg-surface-2 hover:text-fg">
            Bilmayman
          </button>
        </div>
      </div>
      <p className="text-center text-xs text-subtle">Test vaqtida to&apos;g&apos;ri javoblar ko&apos;rsatilmaydi: ularni natijadan keyin ko&apos;rasiz.</p>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-4">
      <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">{icon}</span>
      <div className="mt-3 font-semibold">{title}</div>
      <div className="text-sm text-muted">{text}</div>
    </div>
  );
}

function Review({ answers }: { answers: Answer[] }) {
  const [open, setOpen] = useState(false);
  const wrong = answers.filter((a) => !a.ok);
  return (
    <Card className="p-0 sm:p-0">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between px-5 py-4 text-left sm:px-6">
        <span className="font-semibold">
          Javoblarni ko&apos;rish{" "}
          <span className="text-sm font-normal text-muted">
            ({answers.length - wrong.length} / {answers.length} to&apos;g&apos;ri)
          </span>
        </span>
        <ChevronDown className={cn("size-5 text-muted transition", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="divide-y divide-line border-t border-line">
          {answers.map((a, k) => (
            <li key={k} className="flex gap-3 px-5 py-3 sm:px-6">
              <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-white", a.ok ? "bg-emerald-500" : "bg-rose-500")}>
                {a.ok ? <Check className="size-3.5" strokeWidth={3} /> : <X className="size-3.5" strokeWidth={3} />}
              </span>
              <div className="min-w-0 text-sm">
                <div className="text-xs font-semibold text-muted">
                  {a.q.level} · {SKILL_LABEL[a.q.skill]}
                </div>
                <div className="mt-0.5 font-semibold">{a.q.ru ? withStress(a.q.ru) : a.q.prompt}</div>
                <div className="mt-0.5">
                  {!a.ok && <span className="mr-2 text-rose-600 line-through dark:text-rose-400">{a.given ? withStress(a.given) : "bilmayman"}</span>}
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">{withStress(a.q.answer)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
