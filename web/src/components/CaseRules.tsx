"use client";

import { Lightbulb } from "lucide-react";
import { Card, cn } from "@/components/ui";
import { ADJ_BY_ID, adjForm, CASES, NOUN_BY_ID, nounForm } from "@/lib/cases";
import { withStress } from "@/lib/vocab";

const COLORS = [
  "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-200",
  "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
];

export const caseColor = (i: number) => COLORS[i];

/** Kelishiklar qoidalari: har bir kelishik, ot va sifat qo'shimchalari */
export default function CaseRules() {
  const examples = [NOUN_BY_ID.stol, NOUN_BY_ID.kniga, NOUN_BY_ID.okno, NOUN_BY_ID.brat];
  const adj = ADJ_BY_ID.novyy;

  return (
    <div className="space-y-5">
      <Card>
        <h2 className="font-display text-lg font-bold">Rus tilida 6 ta kelishik</h2>
        <p className="mt-1 text-sm text-muted">
          O&apos;zbek tilida qo&apos;shimcha so&apos;z oxiriga qo&apos;shiladi (-ning, -ga, -ni, -da). Rus tilida esa ot va sifatning oxiri o&apos;zgaradi, ko&apos;pincha oldidan predlog ham keladi.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {CASES.map((c, i) => (
            <div key={c.id} className="rounded-2xl border border-line p-4">
              <div className="flex items-center gap-2">
                <span className={cn("rounded-lg px-2 py-1 text-xs font-bold", caseColor(i))}>{c.short}</span>
                <span className="font-semibold">{withStress(c.ru)}</span>
              </div>
              <div className="mt-2 text-sm">
                <span className="font-semibold">{c.uz}</span>
                <span className="text-muted"> · {c.uzQ}</span>
              </div>
              <div className="mt-0.5 text-sm text-subtle">{withStress(c.q)}</div>
              <p className="mt-2 text-sm text-fg-2">{withStress(c.use)}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold">Otlar: birlikdagi shakllar</h2>
        <p className="mt-1 text-sm text-muted">Har bir rod o&apos;ziga xos qo&apos;shimcha oladi. Jonli erkak rod tushum kelishigida qaratqichga teng bo&apos;ladi.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 pr-3 font-semibold">Kelishik</th>
                <th className="py-2 pr-3 font-semibold">Erkak (jonsiz)</th>
                <th className="py-2 pr-3 font-semibold">Ayol</th>
                <th className="py-2 pr-3 font-semibold">O&apos;rta</th>
                <th className="py-2 font-semibold">Erkak (jonli)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {CASES.map((c, i) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-3">
                    <span className={cn("rounded-md px-1.5 py-0.5 text-xs font-bold", caseColor(i))}>{c.short}</span>
                  </td>
                  {examples.map((ex) => (
                    <td key={ex.id} className={cn("py-2.5 pr-3 font-semibold", c.id === "acc" && ex.animate && "text-rose-600 dark:text-rose-400")}>
                      {withStress(nounForm(ex, "sg", c.id))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold">Sifatlar otga moslashadi</h2>
        <p className="mt-1 text-sm text-muted">Sifat otning rodi, soni va kelishigini takrorlaydi. Masalan, «но&apos;вый»:</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 pr-3 font-semibold">Kelishik</th>
                <th className="py-2 pr-3 font-semibold">Erkak</th>
                <th className="py-2 pr-3 font-semibold">O&apos;rta</th>
                <th className="py-2 pr-3 font-semibold">Ayol</th>
                <th className="py-2 font-semibold">Ko&apos;plik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {CASES.map((c, i) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-3">
                    <span className={cn("rounded-md px-1.5 py-0.5 text-xs font-bold", caseColor(i))}>{c.short}</span>
                  </td>
                  {(["m", "n", "f", "pl"] as const).map((g) => (
                    <td key={g} className="py-2.5 pr-3 font-semibold">
                      {withStress(adjForm(adj, g, c.id))}
                      {c.id === "acc" && (g === "m" || g === "pl") && <span className="block text-[11px] font-normal text-muted">jonli: {withStress(adjForm(adj, g, c.id, true))}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex gap-2.5 rounded-2xl bg-brand-50 p-3.5 text-sm dark:bg-brand-500/10">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" />
          <span>
            Imlo qoidasi: к, г, х, ж, ш, ч, щ dan keyin «ы» emas «и» yoziladi (ру&#769;сский, хоро&#769;ший). Urg&apos;usiz «о» o&apos;rniga ж, ш, ч, щ, ц dan keyin «е» yoziladi (хоро&#769;шего).
          </span>
        </div>
      </Card>
    </div>
  );
}
