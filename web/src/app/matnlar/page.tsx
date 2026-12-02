"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brain, ChevronRight, FileText, Sparkles, Target, Trash2, Wand2 } from "lucide-react";
import { Badge, Button, Card, Chip, IconButton, Notice, PageHeader, scoreTone, SectionTitle, Segmented, Skeleton, TopicIcon } from "@/components/ui";
import { createText } from "@/lib/generate";
import { deleteGenText, learnerProfile, suggestedLevel, useProgress } from "@/lib/progress";
import { Level, LEVELS, SITUATIONS } from "@/lib/texts";
import { MY_TOPIC, TOPICS } from "@/lib/vocab";

const HINTS = ["Zaif so'zlaringiz tanlanmoqda…", "Dialog yozilmoqda…", "Urg'u belgilari qo'yilmoqda…", "Lug'at tayyorlanmoqda…"];

export default function Matnlar() {
  const p = useProgress();
  const router = useRouter();
  const [situation, setSituation] = useState("auto");
  const [topic, setTopic] = useState("auto");
  const [level, setLevel] = useState<Level | null>(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2200);
    return () => clearInterval(t);
  }, [busy]);

  if (!p) return <Skeleton />;

  const suggested = suggestedLevel(p);
  const lvl = level ?? suggested;
  const profile = learnerProfile(p, topic);
  const history = Object.values(p.genTexts).sort((a, b) => b.createdAt - a.createdAt);
  const hasMine = Object.keys(p.customWords).length > 0;

  async function generate() {
    if (!p) return;
    setBusy(true);
    setHint(0);
    setError(null);
    try {
      const id = await createText(p, { situation, topic, level: lvl });
      router.push(`/matnlar/mashq?id=${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik yuz berdi.");
      setBusy(false);
    }
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-300">
            <Sparkles className="size-4" /> Gemini bilan
          </span>
        }
        title="AI matnlar"
        description="Siz uchun yozilgan dialogni o'zbekchaga tarjima qiling. AI xatolaringizni tushuntiradi va keyingi matnni zaif joylaringizga moslaydi."
      />

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="space-y-6 lg:col-span-3">
          <Field label="Vaziyat" hint="Dialog qayerda bo'lib o'tadi">
            {SITUATIONS.map((s) => (
              <Chip key={s.id} active={situation === s.id} onClick={() => setSituation(s.id)}>
                <span aria-hidden>{s.emoji}</span> {s.label}
              </Chip>
            ))}
          </Field>

          <Field label="Urg'u" hint="Matn qaysi so'zlarni mashq qildirsin">
            <Chip active={topic === "auto"} onClick={() => setTopic("auto")}>
              <Target className="size-4" /> Zaif joylarim
            </Chip>
            {hasMine && (
              <Chip active={topic === MY_TOPIC.id} onClick={() => setTopic(MY_TOPIC.id)}>
                <span aria-hidden>{MY_TOPIC.emoji}</span> {MY_TOPIC.title}
              </Chip>
            )}
            {TOPICS.map((t) => (
              <Chip key={t.id} active={topic === t.id} onClick={() => setTopic(t.id)}>
                <span aria-hidden>{t.emoji}</span> {t.title}
              </Chip>
            ))}
          </Field>

          <div>
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">Daraja</span>
              <span className="text-xs text-muted">Tavsiya: {suggested}</span>
            </div>
            <Segmented value={lvl} onChange={setLevel} options={LEVELS.map((l) => ({ value: l, label: l }))} />
          </div>

          {error && <Notice>{error}</Notice>}

          <Button size="lg" block onClick={generate} loading={busy} icon={!busy && <Wand2 className="size-5" />}>
            {busy ? HINTS[hint] : "Yangi matn yaratish"}
          </Button>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <Brain className="size-5" />
            </span>
            <div>
              <div className="font-semibold">AI sizni qanday biladi</div>
              <div className="text-xs text-muted">Har bir matn shu ma&apos;lumotlarga moslanadi</div>
            </div>
          </div>
          <dl className="mt-5 space-y-4">
            <Insight label="Zaif so'zlar" value={profile.weakWords.length}>
              {profile.weakWords.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.weakWords.slice(0, 8).map((w) => (
                    <Badge key={w} tone="warning">
                      {w.split(" = ")[0]}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-sm text-muted">Hali yo&apos;q. Kartochkalarda &quot;Bilmadim&quot; bosgan so&apos;zlaringiz shu yerga tushadi.</p>
              )}
            </Insight>
            <Insight label="Oldingi xatolar" value={Math.min(8, p.mistakes.length)}>
              <p className="mt-1 text-sm text-muted">{p.mistakes.length ? "Shu grammatik qoliplar yangi matnda yana uchraydi." : "Birinchi tarjimadan keyin paydo bo'ladi."}</p>
            </Insight>
            <Insight label="Bilgan so'zlar" value={profile.knownWords.length}>
              <p className="mt-1 text-sm text-muted">Matn asosan shular bilan yoziladi, yangi so&apos;zlar ko&apos;pi bilan 3 ta bo&apos;ladi.</p>
            </Insight>
          </dl>
        </Card>
      </div>

      {history.length > 0 && (
        <section className="mt-10">
          <SectionTitle action={<span className="text-sm text-muted">{history.length} ta</span>}>Mening matnlarim</SectionTitle>
          <Card className="divide-y divide-line p-0 sm:p-0">
            {history.map((t) => {
              const best = p.attempts[t.id]?.score;
              return (
                <div key={t.id} className="group relative flex items-center gap-4 px-4 py-3.5 transition first:rounded-t-[var(--radius-card)] last:rounded-b-[var(--radius-card)] hover:bg-surface-2 sm:px-5">
                  <TopicIcon emoji={t.emoji} size="sm" />
                  <Link href={`/matnlar/mashq?id=${t.id}`} className="min-w-0 flex-1 after:absolute after:inset-0">
                    <div className="truncate font-semibold">{t.place}</div>
                    <div className="truncate text-sm text-muted">
                      {t.level} · {t.lines.length} qator · {new Date(t.createdAt).toLocaleDateString("uz-UZ", { day: "numeric", month: "short" })}
                    </div>
                  </Link>
                  {best !== undefined ? <Badge tone={scoreTone(best)}>{best}%</Badge> : <Badge tone="brand">Yangi</Badge>}
                  <IconButton label="Matnni o'chirish" onClick={() => deleteGenText(t.id)} className="relative z-10 opacity-60 group-hover:opacity-100 hover:text-rose-600">
                    <Trash2 className="size-4" />
                  </IconButton>
                  <ChevronRight className="hidden size-4 text-subtle sm:block" />
                </div>
              );
            })}
          </Card>
        </section>
      )}

      {history.length === 0 && (
        <div className="mt-10 flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-line-strong px-6 py-10 text-center">
          <FileText className="size-8 text-subtle" />
          <p className="mt-3 font-semibold">Hali matn yo&apos;q</p>
          <p className="mt-1 max-w-sm text-sm text-muted">Birinchi matningizni yarating: 1–2 daqiqada tarjima qilasiz va AI baho beradi.</p>
        </div>
      )}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 flex w-full items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-xs text-muted">{hint}</span>
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Insight({ label, value, children }: { label: string; value: number; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-4">
      <div className="flex items-baseline justify-between">
        <dt className="text-sm font-semibold">{label}</dt>
        <dd className="font-display text-lg font-extrabold tabular-nums">{value}</dd>
      </div>
      {children}
    </div>
  );
}
