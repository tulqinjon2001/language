"use client";

import Link from "next/link";
import { ArrowRight, Check, Flame, Gauge, Layers, Play, Sparkles, Target, Trophy } from "lucide-react";
import { Bar, Button, Card, cn, PageHeader, Ring, SectionTitle, Skeleton, TopicIcon } from "@/components/ui";
import { dayKey, learnerProfile, levelInfo, stats, streak, topicProgress, useProgress } from "@/lib/progress";
import { dueIds, newLeftToday } from "@/lib/queue";
import { useNow } from "@/lib/useNow";
import { MY_TOPIC, TOPICS } from "@/lib/vocab";
import { LESSONS } from "@/lib/lessons";
import { nextLessonIndex } from "@/lib/lessonState";

const WEEK = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];

function greeting(now: number) {
  const h = new Date(now).getHours();
  if (h < 5) return "Xayrli tun";
  if (h < 11) return "Xayrli tong";
  if (h < 17) return "Xayrli kun";
  return "Xayrli kech";
}

export default function Home() {
  const p = useProgress();
  const now = useNow();
  if (!p || !now) return <Skeleton />;

  const todayXp = p.daily[dayKey(now)] ?? 0;
  const goal = p.settings.dailyGoal;
  const lv = levelInfo(p.xp);
  const st = stats(p);
  const due = dueIds(p, now).length;
  const fresh = Math.min(newLeftToday(p, now), st.total - st.seen);
  const total = due + fresh;
  const s = streak(p, now);
  const goalDone = todayXp >= goal;
  const weak = learnerProfile(p, "auto").weakWords.length;
  const topics = [...(Object.keys(p.customWords).length ? [MY_TOPIC] : []), ...TOPICS];

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const xp = p.daily[dayKey(d.getTime())] ?? 0;
    return { label: WEEK[d.getDay()], xp, today: i === 6 };
  });

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={`${greeting(now)} 👋`}
        title={p.xp === 0 ? "Rus tilini birga boshlaymiz" : goalDone ? "Bugungi maqsad bajarildi!" : "Bugun ham davom etamiz"}
        description={
          p.xp === 0
            ? "Kuniga 10–15 daqiqa yetarli: kartochkalar so'zlarni eslab qolishga, AI matnlar esa ularni ishlatishga yordam beradi."
            : `Bugun ${todayXp} XP to'pladingiz. ${s > 1 ? `${s} kundan beri uzluksiz o'qiyapsiz.` : ""}`
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Asosiy ustun */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <section className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-lift sm:p-7">
            <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand-300/20 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-28 left-10 size-64 rounded-full bg-gold-300/10 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-50 ring-1 ring-white/15">
                    <Layers className="size-3.5" /> Bugungi kartochkalar
                  </div>
                  <div className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                    {total > 0 ? total : <Check className="size-12" strokeWidth={3} />}
                  </div>
                  <div className="mt-1 text-sm text-brand-100 sm:text-base">
                    {total > 0 ? (
                      <>
                        {due} ta takrorlash · {fresh} ta yangi so&apos;z
                      </>
                    ) : (
                      "Bugungi kartochkalar tugadi. Zo'r!"
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <Ring value={todayXp} max={goal} size={104} stroke={10} tone="inverse">
                    <div>
                      <div className="font-display text-xl font-extrabold">{Math.min(100, Math.round((todayXp / goal) * 100))}%</div>
                      <div className="text-[10px] font-medium text-brand-100">maqsad</div>
                    </div>
                  </Ring>
                  <div className="text-xs font-medium text-brand-100 tabular-nums">
                    {Math.min(todayXp, goal)} / {goal} XP
                  </div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex">
                <Button href="/takrorlash" variant="inverse" size="lg" iconRight={<ArrowRight className="size-5" />}>
                  {total > 0 ? "Boshlash" : "Mashq"}
                </Button>
                <Button
                  href="/matnlar"
                  size="lg"
                  className="bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
                  icon={<Sparkles className="size-5" />}
                >
                  AI matn
                </Button>
              </div>
            </div>
          </section>

          {!p.placement && (
            <Link
              href="/daraja"
              className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-gold-200 bg-gradient-to-r from-gold-50 to-surface p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift dark:border-gold-400/25 dark:from-gold-400/10"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gold-100 text-gold-600 dark:bg-gold-400/20 dark:text-gold-300">
                <Gauge className="size-7" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-display text-lg font-bold">Darajangizni aniqlang</div>
                <div className="text-sm text-muted">5–7 daqiqalik test: mos darslar ochiladi va AI matnlar darajangizga moslanadi.</div>
              </div>
              <ArrowRight className="size-5 shrink-0 text-gold-600 transition group-hover:translate-x-0.5 dark:text-gold-300" />
            </Link>
          )}

          {(() => {
            const ni = nextLessonIndex(p);
            const done = Object.keys(p.lessons).length;
            const lesson = ni !== null ? LESSONS[ni] : null;
            return (
              <Link
                href={lesson ? `/darslar/${lesson.id}` : "/darslar"}
                className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-500/50"
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-3xl dark:bg-brand-500/15">{lesson?.emoji ?? "🏅"}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-muted">
                    {lesson ? `Keyingi dars · ${lesson.n}/${LESSONS.length}` : "A1 kursi"}
                  </div>
                  <div className="truncate font-display text-lg font-bold">{lesson ? lesson.title : "Barcha A1 darslari tugatildi!"}</div>
                  <div className="truncate text-sm text-muted">{lesson ? lesson.goal : `${done} ta dars o'tildi. Takrorlash uchun istalgan darsni oching.`}</div>
                </div>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white transition group-hover:scale-105 dark:bg-brand-500 dark:text-brand-950">
                  <Play className="size-5" fill="currentColor" />
                </span>
              </Link>
            );
          })()}

          <section>
            <SectionTitle action={<span className="hidden text-sm text-muted sm:inline">Mavzuni tanlab, yangi so&apos;zlarni o&apos;rganing</span>}>Mavzular</SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              {topics.map((t) => {
                const tp = topicProgress(p, t.id);
                const done = tp.total > 0 && tp.learned === tp.total;
                return (
                  <Link
                    key={t.id}
                    href={`/takrorlash?mavzu=${t.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-500/50"
                  >
                    <TopicIcon emoji={t.emoji} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold">{t.title}</span>
                        {done ? (
                          <span className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white">
                            <Check className="size-3" strokeWidth={3.5} />
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-muted tabular-nums">
                            {tp.learned}/{tp.total}
                          </span>
                        )}
                      </div>
                      <div className="mb-2.5 truncate text-sm text-muted">{t.desc}</div>
                      <Bar value={tp.learned} max={tp.total} tone={done ? "success" : "brand"} className="h-1.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        {/* O'ng ustun */}
        <aside className="min-w-0 space-y-5">
          <Card>
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-gold-50 text-gold-500 dark:bg-gold-400/15">
                <Flame className="size-6" fill="currentColor" />
              </span>
              <div>
                <div className="font-display text-2xl leading-none font-extrabold">{s} kun</div>
                <div className="mt-1 text-sm text-muted">Eng uzuni: {Math.max(p.bestStreak, s)} kun</div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-7 gap-1.5">
              {week.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      "grid size-8 place-items-center rounded-full text-xs font-bold transition",
                      d.xp >= goal
                        ? "bg-gold-400 text-white"
                        : d.xp > 0
                          ? "bg-gold-100 text-gold-700 dark:bg-gold-400/20 dark:text-gold-300"
                          : "bg-surface-2 text-subtle",
                      d.today && "ring-2 ring-gold-400 ring-offset-2 ring-offset-surface",
                    )}
                    title={`${d.xp} XP`}
                  >
                    {d.xp >= goal ? <Check className="size-3.5" strokeWidth={3.5} /> : d.xp > 0 ? "•" : ""}
                  </div>
                  <span className={cn("text-[11px] font-medium", d.today ? "text-fg" : "text-subtle")}>{d.label}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted">
                <Trophy className="size-4" /> {lv.level}-daraja
              </div>
              <span className="text-sm font-semibold tabular-nums">{p.xp} XP</span>
            </div>
            <Bar value={lv.into} max={lv.need} tone="gold" className="mt-3" />
            <div className="mt-2 text-xs text-muted">Keyingi darajaga {lv.need - lv.into} XP</div>
            <div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-xl bg-surface-2 py-3 text-center">
              <MiniStat value={st.learned} label="o'rganilgan" />
              <MiniStat value={st.mastered} label="mustahkam" />
              <MiniStat value={st.total} label="jami so'z" />
            </div>
          </Card>

          <Link
            href="/matnlar"
            className="group block rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-soft transition hover:border-brand-300 dark:hover:border-brand-500/50"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <Target className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">Zaif joylaringiz bo&apos;yicha matn</div>
                <p className="mt-1 text-sm text-muted">
                  {weak > 0
                    ? `${weak} ta qiyin so'zingizni AI yangi dialogga joylab beradi.`
                    : "AI siz bilgan so'zlar asosida yangi dialog yozadi, siz tarjima qilasiz."}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-300">
                  Matn yaratish <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}

function MiniStat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="font-display text-lg font-extrabold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted">{label}</div>
    </div>
  );
}
