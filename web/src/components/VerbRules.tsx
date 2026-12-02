"use client";

import { Lightbulb } from "lucide-react";
import { Card } from "@/components/ui";
import { withStress } from "@/lib/vocab";

/** Fe'l grammatikasi bo'yicha qisqa qoidalar (o'zbekcha) */
export default function Rules() {
  return (
    <div className="space-y-5">
      <Card>
        <h2 className="font-display text-lg font-bold">1. Hozirgi zamon: ikki xil tuslanish</h2>
        <p className="mt-1 text-sm text-muted">
          Fe'l shaxsga qarab qo'shimcha oladi. Qaysi tuslanishga kirishini «ты» shaklidan bilish oson: <b>-ешь</b> bo'lsa 1-tuslanish, <b>-ишь</b> bo'lsa 2-tuslanish.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 pr-3 font-semibold">Shaxs</th>
                <th className="py-2 pr-3 font-semibold">1-tuslanish</th>
                <th className="py-2 pr-3 font-semibold">Misol: чита'ть</th>
                <th className="py-2 pr-3 font-semibold">2-tuslanish</th>
                <th className="py-2 font-semibold">Misol: говори'ть</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[
                ["я (men)", "-ю / -у", "чита'ю", "-ю / -у", "говорю'"],
                ["ты (sen)", "-ешь", "чита'ешь", "-ишь", "говори'шь"],
                ["он, она', оно' (u)", "-ет", "чита'ет", "-ит", "говори'т"],
                ["мы (biz)", "-ем", "чита'ем", "-им", "говори'м"],
                ["вы (siz)", "-ете", "чита'ете", "-ите", "говори'те"],
                ["они' (ular)", "-ют / -ут", "чита'ют", "-ят / -ат", "говоря'т"],
              ].map((r) => (
                <tr key={r[0]}>
                  <td className="py-2.5 pr-3 text-muted">{withStress(r[0])}</td>
                  <td className="py-2.5 pr-3 font-semibold text-brand-700 dark:text-brand-300">{r[1]}</td>
                  <td className="py-2.5 pr-3">{withStress(r[2])}</td>
                  <td className="py-2.5 pr-3 font-semibold text-sky-700 dark:text-sky-300">{r[3]}</td>
                  <td className="py-2.5">{withStress(r[4])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Tip>Hozirgi zamonda «он», «она'», «оно'» uchun shakl bir xil: он чита'ет, она' чита'ет.</Tip>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold">2. O'tgan zamon: rod muhim!</h2>
        <p className="mt-1 text-sm text-muted">
          Infinitivdagi <b>-ть</b> o'rniga <b>-л</b> qo'yiladi va fe'l egasining <b>rodiga</b> (erkak, ayol, o'rta rod, ko'plik) qarab o'zgaradi. O'zbek tilida bunday farq yo'q, shuning uchun bunga alohida e'tibor bering.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Erkak", "он, я/ты (erkak)", "-л", "чита'л"],
            ["Ayol", "она', я/ты (ayol)", "-ла", "чита'ла"],
            ["O'rta rod", "оно' (narsa)", "-ло", "чита'ло"],
            ["Ko'plik", "мы, вы, они'", "-ли", "чита'ли"],
          ].map(([t, who, end, ex]) => (
            <div key={t} className="rounded-2xl bg-surface-2 p-4">
              <div className="text-xs font-semibold text-muted">{t}</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-brand-700 dark:text-brand-300">{end}</div>
              <div className="mt-1 font-semibold">{withStress(ex)}</div>
              <div className="mt-1 text-xs text-muted">{withStress(who)}</div>
            </div>
          ))}
        </div>
        <Tip>
          Ayol kishi o'zi haqida: «Я чита'ла» (men o'qidim). Erkak kishi: «Я чита'л». «Вы» hurmat shakli bo'lsa ham doim ko'plikda: «Вы чита'ли?»
        </Tip>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold">3. Kelasi zamon</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-surface-2 p-4">
            <div className="text-sm font-semibold">Tugallanmagan fe'l (jarayon)</div>
            <p className="mt-1 text-sm text-muted">бу'ду / бу'дешь / бу'дет … + infinitiv</p>
            <p className="mt-2 font-semibold">{withStress("За'втра я бу'ду чита'ть.")}</p>
            <p className="text-sm text-muted">Ertaga men o'qiyman (o'qish bilan band bo'laman).</p>
          </div>
          <div className="rounded-2xl bg-surface-2 p-4">
            <div className="text-sm font-semibold">Tugallangan fe'l (natija)</div>
            <p className="mt-1 text-sm text-muted">Hozirgi zamon qo'shimchalari bilan, lekin ma'nosi kelasi</p>
            <p className="mt-2 font-semibold">{withStress("За'втра я прочита'ю кни'гу.")}</p>
            <p className="text-sm text-muted">Ertaga kitobni o'qib bo'laman.</p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold">4. Fe'l turlari: tugallangan va tugallanmagan</h2>
        <p className="mt-1 text-sm text-muted">Ko'p rus fe'llari juft bo'ladi. Biri jarayonni, ikkinchisi natijani bildiradi.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 pr-3 font-semibold">Tugallanmagan (НСВ)</th>
                <th className="py-2 pr-3 font-semibold">Tugallangan (СВ)</th>
                <th className="py-2 font-semibold">Qachon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[
                ["де'лать", "сде'лать", "qilmoq / qilib qo'ymoq"],
                ["чита'ть", "прочита'ть", "o'qimoq / o'qib chiqmoq"],
                ["покупа'ть", "купи'ть", "sotib olmoq / sotib olib bo'lmoq"],
                ["говори'ть", "сказа'ть", "gapirmoq / aytmoq"],
              ].map((r) => (
                <tr key={r[0]}>
                  <td className="py-2.5 pr-3 font-semibold">{withStress(r[0])}</td>
                  <td className="py-2.5 pr-3 font-semibold text-brand-700 dark:text-brand-300">{withStress(r[1])}</td>
                  <td className="py-2.5 text-muted">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Tip>
          Jarayon, odat yoki takror bo'lsa tugallanmagan fe'l: «Я ка'ждый день чита'ю» (har kuni o'qiyman). Bir martalik natija bo'lsa tugallangan fe'l: «Я прочита'л кни'гу» (kitobni o'qib bo'ldim).
        </Tip>
      </Card>
    </div>
  );
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 flex gap-2.5 rounded-2xl bg-brand-50 p-3.5 text-sm dark:bg-brand-500/10">
      <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" />
      <span>{typeof children === "string" ? withStress(children) : children}</span>
    </div>
  );
}
