"use client";

import Link from "next/link";
import { ArrowLeft, Dumbbell, Info } from "lucide-react";
import { caseColor } from "@/components/CaseRules";
import { Badge, Button, Card, cn, SpeakButton } from "@/components/ui";
import { phrase } from "@/lib/caseDrill";
import { ADJ_BY_ID, ADJ_TYPE_LABEL, Adjective, adjForm, adjLemma, CASES, GENDER_LABEL, Noun, NOUN_BY_ID, NOUNS } from "@/lib/cases";
import { withStress } from "@/lib/vocab";

export default function WordDetail({ id }: { id: string }) {
  const noun = NOUN_BY_ID[id];
  const adj = ADJ_BY_ID[id];
  return (
    <div className="mx-auto max-w-4xl animate-fade-up">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/kelishiklar" aria-label="Kelishiklarga qaytish" className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg">
          <ArrowLeft className="size-5" />
        </Link>
        <span className="text-sm font-medium text-muted">Kelishiklar</span>
      </div>
      {noun ? <NounView n={noun} /> : <AdjView a={adj} />}
    </div>
  );
}

function Header({ word, uz, badges }: { word: string; uz: string; badges: React.ReactNode }) {
  return (
    <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <SpeakButton text={word} size="lg" />
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{withStress(word)}</h1>
          <p className="mt-0.5 text-muted">{uz}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">{badges}</div>
    </Card>
  );
}

function CaseCell({ i }: { i: number }) {
  const c = CASES[i];
  return (
    <div className="w-32 shrink-0 sm:w-44">
      <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-bold", caseColor(i))}>{c.short}</span>
      <div className="mt-1 text-xs text-muted">{withStress(c.q)}</div>
      <div className="text-[11px] text-subtle">{c.uzQ}</div>
    </div>
  );
}

function Form({ f }: { f: string }) {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
      <span className="text-[16px] font-semibold">{withStress(f)}</span>
      <SpeakButton text={f} size="sm" />
    </div>
  );
}

function NounView({ n }: { n: Noun }) {
  return (
    <>
      <Header
        word={n.sg[0]}
        uz={n.uz}
        badges={
          <>
            <Badge tone={n.gender === "m" ? "info" : n.gender === "f" ? "danger" : "neutral"}>{GENDER_LABEL[n.gender]}</Badge>
            <Badge tone={n.animate ? "gold" : "neutral"}>{n.animate ? "Jonli" : "Jonsiz"}</Badge>
          </>
        }
      />
      {n.note && <Note text={n.note} />}
      <Card className="mt-5 p-0 sm:p-0">
        <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-x-4 border-b border-line px-5 py-3 text-xs font-semibold text-muted sm:px-6">
          <span className="w-32 sm:w-44">Kelishik</span>
          <span>Birlik</span>
          <span>Ko&apos;plik</span>
        </div>
        <div className="divide-y divide-line">
          {CASES.map((c, i) => (
            <div key={c.id} className={cn("grid grid-cols-[auto_1fr_1fr] items-center gap-x-4 px-5 py-3 sm:px-6", c.id === "acc" && n.animate && "bg-gold-50/50 dark:bg-gold-400/5")}>
              <CaseCell i={i} />
              <Form f={n.sg[i]} />
              <Form f={n.pl[i]} />
            </div>
          ))}
        </div>
      </Card>
      {n.animate && <p className="mt-3 text-sm text-muted">Jonli ot: tushum kelishigi (В.п.) qaratqich (Р.п.) bilan bir xil shaklda.</p>}
      <PracticeCta href={`/kelishiklar/mashq?ot=${n.id}`} />
    </>
  );
}

function AdjView({ a }: { a: Adjective }) {
  // namuna: shu sifatga mos birinchi jonli erkak ot va har bir rod uchun ot
  const sample = NOUNS.filter((x) => a.kinds.includes(x.kind));
  const byGender = (["m", "n", "f"] as const).map((g) => sample.find((x) => x.gender === g));
  return (
    <>
      <Header word={adjLemma(a)} uz={a.uz} badges={<Badge>{ADJ_TYPE_LABEL[a.type]}</Badge>} />
      <Card className="mt-5 p-0 sm:p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-muted">
                <th className="px-5 py-3 font-semibold sm:px-6">Kelishik</th>
                <th className="py-3 pr-4 font-semibold">Erkak</th>
                <th className="py-3 pr-4 font-semibold">O&apos;rta</th>
                <th className="py-3 pr-4 font-semibold">Ayol</th>
                <th className="py-3 pr-5 font-semibold">Ko&apos;plik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {CASES.map((c, i) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 sm:px-6">
                    <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-bold", caseColor(i))}>{c.short}</span>
                    <span className="ml-2 text-xs text-muted">{c.uzQ.split("?")[0]}?</span>
                  </td>
                  {(["m", "n", "f", "pl"] as const).map((g) => (
                    <td key={g} className="py-3 pr-4 text-[15px] font-semibold">
                      {withStress(adjForm(a, g, c.id))}
                      {c.id === "acc" && (g === "m" || g === "pl") && (
                        <span className="block text-[11px] font-normal text-muted">jonli: {withStress(adjForm(a, g, c.id, true))}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {byGender.some(Boolean) && (
        <Card className="mt-5">
          <h2 className="font-display text-lg font-bold">Ot bilan birga</h2>
          <p className="text-sm text-muted">Sifat otning rodi va kelishigiga moslashadi</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {byGender.filter((x): x is Noun => !!x).map((x) => (
              <div key={x.id} className="rounded-2xl bg-surface-2 p-4 text-sm">
                <div className="text-xs font-semibold text-muted">{GENDER_LABEL[x.gender]}</div>
                {(["nom", "gen", "ins", "prep"] as const).map((c) => (
                  <div key={c} className="mt-1.5 flex justify-between gap-2">
                    <span className="font-semibold">{withStress(phrase(x, "sg", c, a))}</span>
                    <span className="text-xs text-subtle">{CASES.find((k) => k.id === c)!.short}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Card>
      )}
      <PracticeCta href="/kelishiklar/mashq?sifat=1" />
    </>
  );
}

function Note({ text }: { text: string }) {
  return (
    <div className="mt-4 flex gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm dark:bg-amber-500/10">
      <Info className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
      <span>{withStress(text)}</span>
    </div>
  );
}

function PracticeCta({ href }: { href: string }) {
  return (
    <Card className="mt-5 flex flex-col items-center justify-between gap-4 sm:flex-row">
      <div>
        <div className="font-semibold">Jumlalarda mashq qiling</div>
        <div className="text-sm text-muted">Barcha kelishiklar, birlik va ko&apos;plik</div>
      </div>
      <Button href={href} icon={<Dumbbell className="size-4" />}>
        Mashq boshlash
      </Button>
    </Card>
  );
}
