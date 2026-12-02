// Kelishik mashqlari: jumla ichida ot (yoki sifat + ot) shaklini topish.

import { adjectivesFor, adjForm, Adjective, CASE_BY_ID, CaseId, CASES, Kind, Noun, nounForm, NOUNS, Num, uzPhrase } from "./cases";

export type CaseQuestionKind = "type" | "choice" | "which";

export type CaseQuestion = {
  id: number;
  kind: CaseQuestionKind;
  caseId: CaseId;
  num: Num;
  noun: Noun;
  adj?: Adjective;
  before: string; // bo'shliqdan oldingi matn (predlog bilan)
  after: string; // bo'shliqdan keyingi matn
  base: string; // bosh kelishikdagi birikma (lug'at shakli)
  answer: string; // to'g'ri shakl (urg'u bilan); "which" turida kelishik nomi
  filled: string; // to'g'ri shakl (har doim)
  options?: string[];
  uz: string;
  rule: string;
};

type Ctx = { ru: string; uz: string; kinds?: Kind[] }; // kinds: qaysi otlar bilan ma'noli

// {X} — bo'shliq; {o} — о/об; {s} — с/со
const CONTEXTS: Record<CaseId, Ctx[]> = {
  nom: [
    { ru: "Э'то {X}.", uz: "Bu — {X}." },
    { ru: "Где {X}?", uz: "{X} qayerda?" },
  ],
  gen: [
    { ru: "У меня' нет {X}.", uz: "Menda {X} yo'q." },
    { ru: "Э'то пода'рок для {X}.", uz: "Bu {X} uchun sovg'a.", kinds: ["person"] },
  ],
  dat: [
    { ru: "Я иду' к {X}.", uz: "Men {X} tomon ketyapman.", kinds: ["person", "place", "thing"] },
    { ru: "Мы подхо'дим к {X}.", uz: "Biz {X} yoniga yaqinlashyapmiz.", kinds: ["person", "place", "thing"] },
    { ru: "Я скуча'ю по {X}.", uz: "Men {X}ni sog'indim.", kinds: ["person", "place", "time"] },
  ],
  acc: [
    { ru: "Я ви'жу {X}.", uz: "Men {X}ni ko'ryapman." },
    { ru: "Я люблю' {X}.", uz: "Men {X}ni yaxshi ko'raman." },
  ],
  ins: [
    { ru: "Я ря'дом {s} {X}.", uz: "Men {X} yonidaman.", kinds: ["person", "place", "thing"] },
    { ru: "Мы гуля'ем {s} {X}.", uz: "Biz {X} bilan sayr qilyapmiz.", kinds: ["person"] },
    { ru: "Мы дово'льны {X}.", uz: "Biz {X}dan mamnunmiz." },
  ],
  prep: [
    { ru: "Я ду'маю {o} {X}.", uz: "Men {X} haqida o'ylayman." },
    { ru: "Мы говори'м {o} {X}.", uz: "Biz {X} haqida gapiryapmiz." },
  ],
};

const plainLower = (s: string) => s.replace(/'/g, "").toLowerCase();

/** о → об unli oldidan (а, о, у, э, и) */
function prepO(next: string): string {
  return /^[аоуэи]/.test(plainLower(next)) ? "об" : "о";
}

/** с → со: с/з/ш/ж + undosh oldidan (со столо'м, со студе'нтом) */
function prepS(next: string): string {
  return /^[сзшж][бвгджзклмнпрстфхцчшщ]/.test(plainLower(next)) ? "со" : "с";
}

const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function phrase(noun: Noun, num: Num, c: CaseId, adj?: Adjective): string {
  const nf = nounForm(noun, num, c);
  if (!adj) return nf;
  return `${adjForm(adj, num === "pl" ? "pl" : noun.gender, c, noun.animate)} ${nf}`;
}

export const CASE_NAME = (c: CaseId) => `${CASE_BY_ID[c].uz} (${CASE_BY_ID[c].ru.replace(/'/g, "")})`;

let seq = 0;

export type CaseDrillOptions = {
  cases: CaseId[];
  withAdj: boolean;
  numbers: Num[];
  nounIds?: string[];
};

export function buildCaseDrill(opts: CaseDrillOptions, count: number): CaseQuestion[] {
  const nouns = opts.nounIds?.length ? NOUNS.filter((x) => opts.nounIds!.includes(x.id)) : NOUNS;
  const out: CaseQuestion[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 20) {
    const noun = pick(nouns);
    if (out.length && out[out.length - 1].noun.id === noun.id && nouns.length > 1) continue;
    const caseId = pick(opts.cases);
    const num = pick(opts.numbers);
    const adj = opts.withAdj ? pick(adjectivesFor(noun)) : undefined;
    const fitting = CONTEXTS[caseId].filter((c) => !c.kinds || c.kinds.includes(noun.kind));
    const ctx = pick(fitting.length ? fitting : CONTEXTS[caseId]);
    const filled = phrase(noun, num, caseId, adj);

    const ru = ctx.ru.replace("{o}", prepO(filled)).replace("{s}", prepS(filled));
    const [before, after] = ru.split("{X}");
    const uz = ctx.uz.replace("{X}", uzPhrase(noun, num, adj));
    const rule = CASE_BY_ID[caseId].rule + (noun.note ? ` ${noun.note}` : "") + (adj ? " Sifat ot bilan rod, son va kelishikda moslashadi." : "");

    const r = Math.random();
    const kind: CaseQuestionKind = r < 0.2 ? "which" : r < 0.6 ? "type" : "choice";

    let options: string[] | undefined;
    let answer = filled;
    if (kind === "choice") {
      const others = shuffle([...new Set(CASES.map((c) => phrase(noun, num, c.id, adj)).filter((f) => f !== filled))]).slice(0, 3);
      options = shuffle([filled, ...others]);
    } else if (kind === "which") {
      answer = CASE_NAME(caseId);
      options = CASES.map((c) => CASE_NAME(c.id));
    }

    out.push({
      id: ++seq,
      kind,
      caseId,
      num,
      noun,
      adj,
      before,
      after,
      base: phrase(noun, num, "nom", adj),
      answer,
      filled,
      options,
      uz,
      rule,
    });
  }
  return out;
}
