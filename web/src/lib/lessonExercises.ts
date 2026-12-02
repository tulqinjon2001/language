// Dars mashqlari: dars mazmunidan avtomatik yasaladi.

import type { Lesson, Pair } from "./lessons";
import { plain } from "./vocab";

export type Exercise =
  | { kind: "match"; pairs: Pair[]; left: Pair[]; right: Pair[] }
  | { kind: "listen"; ru: string; options: string[]; answer: string }
  | { kind: "choice"; q: string; options: string[]; answer: string; explain: string }
  | { kind: "order"; ru: string; uz: string; tokens: string[] }
  | { kind: "type"; uz: string; answer: string };

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const norm = (s: string) => plain(s).toLowerCase().replace(/ё/g, "е").replace(/[.,!?…«»—-]/g, " ").replace(/\s+/g, " ").trim();

export function buildExercises(l: Lesson): Exercise[] {
  // tinglash: kamida 2 so'zli qatorlar
  const lines = shuffle(l.dialog.filter((d) => d.ru.split(" ").length >= 2));
  const listen = lines.slice(0, 2).map((d): Exercise => {
    const others = shuffle(l.dialog.filter((x) => x.uz !== d.uz).map((x) => x.uz)).slice(0, 3);
    return { kind: "listen", ru: d.ru, answer: d.uz, options: shuffle([d.uz, ...others]) };
  });

  const choices = shuffle(l.choices).map((c): Exercise => ({ kind: "choice", ...c, options: shuffle(c.options) }));

  const order = l.order.map(({ ru, uz: tr }): Exercise => {
    let tokens = shuffle(ru.split(" "));
    // aralashtirilgan tartib asl gap bilan bir xil bo'lmasin
    for (let i = 0; i < 5 && tokens.join(" ") === ru; i++) tokens = shuffle(tokens);
    return { kind: "order", ru, uz: tr, tokens };
  });

  // yozish: bitta so'zli, oddiy lug'at elementlari
  const typeable = shuffle(l.words.filter((w) => !/[ /…?]/.test(w.ru.trim())));
  const type = typeable.slice(0, 2).map((w): Exercise => ({ kind: "type", uz: w.uz, answer: w.ru }));

  const pairs = shuffle(l.words).slice(0, 5);
  const match: Exercise = { kind: "match", pairs, left: shuffle(pairs), right: shuffle(pairs) };

  const seq: (Exercise | undefined)[] = [
    match,
    listen[0],
    choices[0],
    order[0],
    choices[1],
    type[0],
    listen[1],
    choices[2],
    order[1],
    type[1],
    choices[3],
    order[2],
  ];
  return seq.filter((x): x is Exercise => !!x);
}

/** Gapirish mashqi: aytilgan matn namunaga qanchalik yaqin (0–1) */
export function similarity(target: string, said: string): number {
  const a = norm(target).split(" ").filter(Boolean);
  const b = new Set(norm(said).split(" ").filter(Boolean));
  if (!a.length) return 0;
  return a.filter((w) => b.has(w)).length / a.length;
}

export { norm as normalizeRu };
