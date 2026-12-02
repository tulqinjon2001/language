"use client";

import Link from "next/link";
import { ArrowLeft, Dumbbell, Info, Repeat } from "lucide-react";
import { Badge, Button, Card, cn, SpeakButton } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { withStress } from "@/lib/vocab";
import { ruleFor } from "@/lib/verbDrill";
import { ASPECT_LABEL, future, GENDER_TO_PERSON, GENDERS, group, GROUP_LABEL, PERSONS, present, uzPast, uzPresent, VERB_BY_ID, VERBS } from "@/lib/verbs";
import { plain } from "@/lib/vocab";

export default function VerbDetail({ id }: { id: string }) {
  const v = VERB_BY_ID[id];
  const p = useProgress();
  const st = p?.verbStats[id];
  const g = group(v);
  const pres = present(v);
  const fut = future(v);
  const pairVerb = v.pair ? VERBS.find((x) => plain(x.inf) === plain(v.pair!)) : undefined;

  return (
    <div className="mx-auto max-w-4xl animate-fade-up">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/fellar" aria-label="Fe'llarga qaytish" className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <ArrowLeft className="size-5" />
        </Link>
        <span className="text-sm font-medium text-muted">Fe&apos;llar</span>
      </div>

      <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <SpeakButton text={v.inf} size="lg" />
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{withStress(v.inf)}</h1>
            <p className="mt-0.5 text-muted">{v.uz}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={g === "irr" ? "warning" : g === "2" ? "info" : "neutral"}>{GROUP_LABEL[g]}</Badge>
          <Badge tone={v.aspect === "pf" ? "brand" : "neutral"}>{ASPECT_LABEL[v.aspect]}</Badge>
          {st && (
            <Badge tone="gold">
              {st.right}/{st.right + st.wrong} to&apos;g&apos;ri
            </Badge>
          )}
        </div>
      </Card>

      {(v.pair || v.note) && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {v.pair && (
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft">
              <Repeat className="size-4 shrink-0 text-brand-600 dark:text-brand-300" />
              <div className="min-w-0 text-sm">
                <span className="text-muted">Jufti ({v.aspect === "ipf" ? "tugallangan" : "tugallanmagan"}): </span>
                {pairVerb ? (
                  <Link href={`/fellar/${pairVerb.id}`} className="font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
                    {withStress(v.pair)}
                  </Link>
                ) : (
                  <span className="font-semibold">{withStress(v.pair)}</span>
                )}
              </div>
            </div>
          )}
          {v.note && (
            <div className="flex gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm dark:bg-amber-500/10">
              <Info className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <span>{withStress(v.note)}</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        {pres ? (
          <Table title="Hozirgi zamon" subtitle={ruleFor(v, "present")}>
            {pres.map((f, i) => (
              <Row key={i} who={PERSONS[i].ru} form={f} uz={`${PERSONS[i].uz} ${uzPresent(v.stem, i)}`} />
            ))}
          </Table>
        ) : (
          <Card>
            <h2 className="font-display text-lg font-bold">Hozirgi zamon</h2>
            <p className="mt-2 text-sm text-muted">
              {v.noPresent
                ? "Bu fe'l hozirgi zamonda deyarli ishlatilmaydi: «Я до'ма» — men uydaman."
                : "Tugallangan fe'llarning hozirgi zamoni bo'lmaydi. Hozirgi jarayon uchun juftidan foydalaning."}
            </p>
            {v.pair && !v.noPresent && pairVerb && (
              <Button href={`/fellar/${pairVerb.id}`} variant="secondary" size="sm" className="mt-4">
                {withStress(v.pair)} jadvali
              </Button>
            )}
          </Card>
        )}

        <Table title="O'tgan zamon" subtitle="Shaxsga emas, rodga qarab o'zgaradi">
          {v.past.map((f, i) => (
            <Row
              key={i}
              who={GENDERS[i].ru}
              whoNote={GENDERS[i].label}
              form={f}
              uz={`${GENDERS[i].uz} ${uzPast(v.stem, GENDER_TO_PERSON[i])}`}
              highlight
            />
          ))}
        </Table>

        <Table title="Kelasi zamon" subtitle={v.aspect === "ipf" && v.id !== "byt" ? "бу'ду + infinitiv" : "Oddiy shakl (natija)"}>
          {fut.map((f, i) => (
            <Row key={i} who={PERSONS[i].ru} form={f} uz={`${PERSONS[i].uz} ${uzPresent(v.stem, i)}`} />
          ))}
        </Table>

        <Card className="p-0 sm:p-0">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <h2 className="font-display text-lg font-bold">Buyruq mayli</h2>
            <p className="text-sm text-muted">«ты» (sen) va «вы» (siz, hurmat yoki ko&apos;plik)</p>
          </div>
          {v.imp ? (
            <div className="divide-y divide-line">
              <Row who="ты" form={v.imp[0]} uz={`${v.stem}!`} />
              <Row who="вы" form={v.imp[1]} uz={`${v.stem}${/[aeiou]$/i.test(v.stem) ? "ng" : "ing"}!`} />
            </div>
          ) : (
            <p className="px-5 py-4 text-sm text-muted sm:px-6">Bu fe&apos;lning buyruq shakli deyarli ishlatilmaydi.</p>
          )}
        </Card>
      </div>

      <Card className="mt-5 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <div className="font-semibold">Shu fe&apos;lni mashq qiling</div>
          <div className="text-sm text-muted">Barcha zamonlar va shaxslar bo&apos;yicha 10 ta savol</div>
        </div>
        <Button href={`/fellar/mashq?fel=${v.id}`} icon={<Dumbbell className="size-4" />}>
          Mashq boshlash
        </Button>
      </Card>
    </div>
  );
}

function Table({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <Card className="p-0 sm:p-0">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <p className="text-sm text-muted">{withStress(subtitle)}</p>
      </div>
      <div className="divide-y divide-line">{children}</div>
    </Card>
  );
}

function Row({ who, whoNote, form, uz, highlight }: { who: string; whoNote?: string; form: string; uz: string; highlight?: boolean }) {
  return (
    <div className="flex items-center gap-3 px-5 py-2.5 sm:px-6">
      <div className="w-24 shrink-0 text-sm text-muted sm:w-28">
        {withStress(who)}
        {whoNote && <div className="text-[11px] text-subtle">{whoNote}</div>}
      </div>
      <div className="min-w-0 flex-1">
        <div className={cn("text-[17px] font-semibold", highlight && "text-brand-700 dark:text-brand-300")}>{withStress(form)}</div>
        <div className="truncate text-xs text-subtle">{uz}</div>
      </div>
      <SpeakButton text={form} size="sm" />
    </div>
  );
}
