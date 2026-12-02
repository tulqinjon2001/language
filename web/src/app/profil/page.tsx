"use client";

import { Flame, Lock, RotateCcw, Star, Trophy, Zap } from "lucide-react";
import { Bar, Button, Card, cn, PageHeader, SectionTitle, Segmented, Skeleton } from "@/components/ui";
import { ACHIEVEMENTS, dayKey, levelInfo, Progress, resetProgress, stats, streak, updateSettings, useProgress } from "@/lib/progress";
import { useNow } from "@/lib/useNow";
import { ThemeSwitch } from "@/components/ThemeToggle";

const DAYS = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];

export default function Profil() {
  const p = useProgress();
  const now = useNow();
  if (!p || !now) return <Skeleton />;

  const lv = levelInfo(p.xp);
  const st = stats(p);
  const s = streak(p, now);
  const goal = p.settings.dailyGoal;

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (13 - i));
    return { label: DAYS[d.getDay()], date: d.getDate(), xp: p.daily[dayKey(d.getTime())] ?? 0, today: i === 13 };
  });
  const maxXp = Math.max(goal, ...days.map((d) => d.xp));
  const weekXp = days.slice(7).reduce((a, d) => a + d.xp, 0);
  const unlocked = Object.keys(p.unlocked).length;

  return (
    <div className="animate-fade-up">
      <PageHeader title="Profil" description="Natijalaringiz, yutuqlar va sozlamalar." />

      <Card className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-gold-300/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="grid size-20 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-gold-300 to-gold-500 text-white shadow-lift">
            <div className="text-center">
              <div className="font-display text-3xl leading-none font-extrabold">{lv.level}</div>
              <div className="text-[10px] font-bold tracking-wider uppercase opacity-90">daraja</div>
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <div className="font-display text-xl font-extrabold">{p.xp.toLocaleString("uz-UZ")} XP</div>
              <div className="text-sm text-muted">yana {lv.need - lv.into} XP</div>
            </div>
            <Bar value={lv.into} max={lv.need} tone="gold" className="mt-3 h-2.5" />
          </div>
        </div>
        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={<Flame className="size-4" fill="currentColor" />} tone="text-gold-500" label="Streak" value={`${s} kun`} />
          <Stat icon={<Trophy className="size-4" />} tone="text-gold-500" label="Eng uzun" value={`${Math.max(p.bestStreak, s)} kun`} />
          <Stat icon={<Zap className="size-4" />} tone="text-brand-500" label="Bu hafta" value={`${weekXp} XP`} />
          <Stat icon={<Star className="size-4" />} tone="text-brand-500" label="O'rganilgan" value={`${st.learned} / ${st.total}`} />
        </div>
      </Card>

      <Card className="mt-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold">Faollik</h2>
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <span className="size-2 rounded-full bg-emerald-500" /> maqsad bajarilgan
          </span>
        </div>
        <div className="mt-5 flex h-40 items-end gap-1.5 sm:gap-2.5">
          {days.map((d, i) => (
            <div key={i} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[11px] font-semibold text-muted tabular-nums opacity-0 transition group-hover:opacity-100">{d.xp}</span>
              <div
                className={cn(
                  "w-full rounded-lg transition-[height] duration-700",
                  d.xp >= goal ? "bg-emerald-500" : d.xp > 0 ? "bg-brand-400" : "bg-surface-3",
                  d.today && "ring-2 ring-brand-400 ring-offset-2 ring-offset-surface",
                )}
                style={{ height: `${Math.max(6, (d.xp / maxXp) * 100)}%` }}
                title={`${d.xp} XP`}
              />
              <span className={cn("text-[11px] font-medium", d.today ? "text-fg" : "text-subtle")}>{d.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <section className="mt-10">
        <SectionTitle action={<span className="text-sm text-muted tabular-nums">{unlocked} / {ACHIEVEMENTS.length}</span>}>Yutuqlar</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ACHIEVEMENTS.map((a) => {
            const got = p.unlocked[a.id];
            return (
              <div
                key={a.id}
                className={cn(
                  "relative rounded-2xl border p-4 transition",
                  got ? "border-gold-200 bg-gradient-to-b from-gold-50 to-surface shadow-soft dark:border-gold-400/25 dark:from-gold-400/10" : "border-line bg-surface",
                )}
              >
                <div className={cn("text-3xl", !got && "opacity-30 grayscale")}>{a.emoji}</div>
                {!got && <Lock className="absolute top-4 right-4 size-4 text-subtle" />}
                <div className={cn("mt-3 font-semibold", !got && "text-muted")}>{a.title}</div>
                <div className="mt-0.5 text-xs text-muted">{a.desc}</div>
                {got && <div className="mt-2 text-[11px] font-semibold text-gold-600 dark:text-gold-300">{new Date(got).toLocaleDateString("uz-UZ", { day: "numeric", month: "short" })}</div>}
              </div>
            );
          })}
        </div>
      </section>

      <Settings p={p} />
    </div>
  );
}

function Stat({ icon, tone, label, value }: { icon: React.ReactNode; tone: string; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-3.5">
      <div className={cn("flex items-center gap-1.5 text-xs font-semibold", tone)}>
        {icon}
        <span className="text-muted">{label}</span>
      </div>
      <div className="mt-1 font-display text-lg font-extrabold tabular-nums">{value}</div>
    </div>
  );
}

function Settings({ p }: { p: Progress }) {
  const st = p.settings;
  return (
    <section className="mt-10">
      <SectionTitle>Sozlamalar</SectionTitle>
      <Card className="divide-y divide-line p-0 sm:p-0">
        <Row
          title="Til darajasi"
          desc={p.placement ? `Test natijasi: ${p.placement.level} · ${new Date(p.placement.at).toLocaleDateString("uz-UZ", { day: "numeric", month: "long" })}` : "Hali aniqlanmagan. Test 5–7 daqiqa davom etadi."}
        >
          <Button href="/daraja" variant="secondary" size="sm">
            {p.placement ? "Qayta topshirish" : "Testni topshirish"}
          </Button>
        </Row>
        <Row title="Mavzu" desc="Yorug', qorong'i yoki qurilma sozlamasiga ergashish">
          <ThemeSwitch />
        </Row>
        <Row title="Kunlik maqsad" desc="Har kuni nechta XP to'plamoqchisiz">
          <Segmented size="sm" value={st.dailyGoal} onChange={(v) => updateSettings({ dailyGoal: v })} options={[20, 50, 100, 200].map((v) => ({ value: v, label: v }))} />
        </Row>
        <Row title="Kuniga yangi so'zlar" desc="Kartochkalarda nechta yangi so'z chiqsin">
          <Segmented size="sm" value={st.newLimit} onChange={(v) => updateSettings({ newLimit: v })} options={[5, 10, 15, 20].map((v) => ({ value: v, label: v }))} />
        </Row>
        <Row title="Kartochka yo'nalishi" desc="UZ → RU gapirishni yaxshiroq mashq qildiradi">
          <Segmented
            size="sm"
            value={st.direction}
            onChange={(v) => updateSettings({ direction: v })}
            options={[
              { value: "ru-uz", label: "RU → UZ" },
              { value: "uz-ru", label: "UZ → RU" },
            ]}
          />
        </Row>
        <Row title="Avtomatik talaffuz" desc="Ruscha so'z ko'ringanda ovoz chiqsin">
          <Segmented
            size="sm"
            value={st.autoSpeak}
            onChange={(v) => updateSettings({ autoSpeak: v })}
            options={[
              { value: true, label: "Yoqilgan" },
              { value: false, label: "O'chiq" },
            ]}
          />
        </Row>
        <Row title="Progressni o'chirish" desc="Barcha XP, so'zlar va matnlar o'chadi. Qaytarib bo'lmaydi.">
          <Button
            variant="danger"
            size="sm"
            icon={<RotateCcw className="size-4" />}
            onClick={() => {
              if (confirm("Barcha progress o'chiriladi va qaytarib bo'lmaydi. Davom etasizmi?")) resetProgress();
            }}
          >
            Noldan boshlash
          </Button>
        </Row>
      </Card>
    </section>
  );
}

function Row({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-sm text-muted">{desc}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
