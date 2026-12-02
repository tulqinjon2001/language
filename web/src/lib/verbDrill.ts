// Fe'l mashqlari uchun savollar generatori.

import { future, group, present, Tense, uzPast, uzPresent, Verb, VERBS } from "./verbs";

export type QuestionKind = "type" | "choice" | "gender" | "pronoun";

export type Question = {
  id: number;
  kind: QuestionKind;
  verb: Verb;
  tense: Tense;
  subject: string; // ruscha ega (urg'u bilan)
  subjectNote?: string; // masalan: "erkak", "ayol"
  form?: string; // "pronoun" turida ko'rsatiladigan fe'l shakli
  answer: string; // to'g'ri javob (urg'u bilan)
  options?: string[];
  uz: string; // butun iboraning o'zbekcha tarjimasi
  rule: string;
};

type Subject = { ru: string; uz: string; note?: string; person: number; gender: number };

// person: 0 я, 1 ты, 2 u, 3 мы, 4 вы, 5 они | gender: 0 erkak, 1 ayol, 2 o'rta, 3 ko'plik
const SUBJECTS: Subject[] = [
  { ru: "я", uz: "men", note: "erkak", person: 0, gender: 0 },
  { ru: "я", uz: "men", note: "ayol", person: 0, gender: 1 },
  { ru: "ты", uz: "sen", note: "erkak", person: 1, gender: 0 },
  { ru: "ты", uz: "sen", note: "ayol", person: 1, gender: 1 },
  { ru: "он", uz: "u", person: 2, gender: 0 },
  { ru: "она'", uz: "u", note: "ayol", person: 2, gender: 1 },
  { ru: "оно'", uz: "u", note: "narsa", person: 2, gender: 2 },
  { ru: "Ази'з", uz: "Aziz", person: 2, gender: 0 },
  { ru: "А'нна", uz: "Anna", person: 2, gender: 1 },
  { ru: "брат", uz: "akam", person: 2, gender: 0 },
  { ru: "ма'ма", uz: "oyim", person: 2, gender: 1 },
  { ru: "мы", uz: "biz", person: 3, gender: 3 },
  { ru: "вы", uz: "siz", person: 4, gender: 3 },
  { ru: "они'", uz: "ular", person: 5, gender: 3 },
  { ru: "друзья'", uz: "do'stlar", person: 5, gender: 3 },
  { ru: "де'ти", uz: "bolalar", person: 5, gender: 3 },
];

export const PRONOUN_OPTIONS = ["я", "ты", "он / она'", "мы", "вы", "они'"];

const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Javobni solishtirish uchun: urg'u, ё, katta harf va tinish belgilari e'tiborga olinmaydi */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/['́’`´]/g, "")
    .replace(/ё/g, "е")
    .replace(/[.,!?;:«»"()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(q: Question, input: string): boolean {
  return normalize(input) === normalize(q.answer);
}

export function ruleFor(v: Verb, tense: Tense): string {
  if (tense === "past") {
    const base = "O'tgan zamonda fe'l shaxsga emas, rodga qarab o'zgaradi: -л (erkak), -ла (ayol), -ло (o'rta rod), -ли (ko'plik). «я» va «ты» gapiruvchining jinsiga qarab -л yoki -ла oladi.";
    return ["idti", "poyti", "moch"].includes(v.id) && v.note ? `${base} ${v.note}` : base;
  }
  if (tense === "future") {
    if (v.id === "byt") return "быть fe'lining kelasi zamoni: бу'ду, бу'дешь, бу'дет, бу'дем, бу'дете, бу'дут.";
    if (v.aspect === "ipf") return "Tugallanmagan fe'lning kelasi zamoni: бу'ду / бу'дешь / бу'дет … + infinitiv. Masalan: я бу'ду чита'ть (o'qiyman, o'qib turaman).";
    return "Tugallangan fe'lning hozirgi zamoni yo'q: uning shakllari kelasi zamonni bildiradi. Masalan: я сде'лаю (qilib qo'yaman).";
  }
  const g = group(v);
  if (g === "1") return "1-tuslanish qo'shimchalari: -ю/-у, -ешь, -ет, -ем, -ете, -ют/-ут.";
  if (g === "2") return "2-tuslanish qo'shimchalari: -ю/-у, -ишь, -ит, -им, -ите, -ят/-ат.";
  return v.note ?? "Bu fe'l noto'g'ri tuslanadi, shakllarini yodlab olish kerak.";
}

function uzFor(v: Verb, tense: Tense, s: Subject): string {
  const verb = tense === "past" ? uzPast(v.stem, s.person) : uzPresent(v.stem, s.person);
  return `${s.uz} ${verb}`;
}

let seq = 0;

function makeQuestion(v: Verb, tense: Tense): Question {
  const rule = ruleFor(v, tense);

  if (tense === "past") {
    const s = pick(SUBJECTS);
    const answer = v.past[s.gender];
    const kind: QuestionKind = Math.random() < 0.55 ? "gender" : "type";
    return {
      id: ++seq,
      kind,
      verb: v,
      tense,
      subject: s.ru,
      subjectNote: s.note,
      answer,
      options: kind === "gender" ? [...v.past] : undefined,
      uz: uzFor(v, tense, s),
      rule,
    };
  }

  const table = tense === "present" ? present(v)! : future(v);
  // hozirgi/kelasi zamonda rod muhim emas: "erkak/ayol" izohisiz egalar
  const pool = SUBJECTS.filter((s) => !(s.person < 2 && s.gender === 1));
  const s = pick(pool);
  const answer = table[s.person];

  const r = Math.random();
  const kind: QuestionKind = tense === "present" && r < 0.2 ? "pronoun" : r < 0.6 ? "type" : "choice";

  if (kind === "pronoun") {
    return {
      id: ++seq,
      kind,
      verb: v,
      tense,
      subject: "",
      form: answer,
      answer: PRONOUN_OPTIONS[s.person],
      options: PRONOUN_OPTIONS,
      uz: uzFor(v, tense, { ...s, uz: ["men", "sen", "u", "biz", "siz", "ular"][s.person] }),
      rule,
    };
  }

  let options: string[] | undefined;
  if (kind === "choice") {
    const others = shuffle([...new Set(table.filter((f) => f !== answer))]).slice(0, 3);
    options = shuffle([answer, ...others]);
  }
  return { id: ++seq, kind, verb: v, tense, subject: s.ru, subjectNote: s.note && s.person === 2 ? s.note : undefined, answer, options, uz: uzFor(v, tense, s), rule };
}

/** Sessiya: tanlangan fe'llar va zamonlardan aralash savollar */
export function buildDrill(verbIds: string[], tenses: Tense[], count: number): Question[] {
  const verbs = verbIds.length ? VERBS.filter((v) => verbIds.includes(v.id)) : VERBS;
  const out: Question[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 20) {
    const v = pick(verbs);
    const allowed = tenses.filter((t) => t !== "present" || present(v));
    if (!allowed.length) continue;
    const q = makeQuestion(v, pick(allowed));
    // ketma-ket bir xil fe'l chiqmasin
    if (out.length && out[out.length - 1].verb.id === v.id && verbs.length > 1) continue;
    out.push(q);
  }
  return out;
}

export const TENSE_LABEL: Record<Tense, string> = { present: "hozirgi zamon", past: "o'tgan zamon", future: "kelasi zamon" };
