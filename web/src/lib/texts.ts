// AI yaratadigan vaziyatli matnlar: turlar va yordamchi funksiyalar.
// Urg'u urg'uli unlidan keyin ' bilan belgilanadi (vocab.ts dagi kabi).

import { plain } from "./vocab";

export type Level = "A1" | "A2" | "B1" | "B2";

export type GlossItem = {
  ru: string; // lug'at shakli (urg'u bilan)
  uz: string;
  forms?: string[]; // matnda uchraydigan shakllar (urg'usiz)
};

export type GenOptions = {
  situation: string; // SITUATIONS id
  topic: string; // vocab mavzu id yoki "auto"
  level: Level;
};

export type PracticeText = {
  id: string;
  place: string;
  emoji: string;
  level: Level;
  lines: string[];
  reference: string[]; // namunaviy tarjima (AI tekshiruvi uchun yo'riqnoma)
  glossary: GlossItem[];
  focus: string[]; // matn qaysi zaif joylarni mashq qildiradi
  grammarNote?: string;
  opts: GenOptions;
  createdAt: number;
};

export const SITUATIONS = [
  { id: "auto", label: "Tasodifiy", emoji: "🎲" },
  { id: "maktab", label: "Maktabda", emoji: "🏫" },
  { id: "ish", label: "Ishda", emoji: "💼" },
  { id: "kocha", label: "Ko'chada", emoji: "🚶" },
  { id: "uy", label: "Uyda", emoji: "🏠" },
  { id: "dokon", label: "Do'konda", emoji: "🛒" },
  { id: "kafe", label: "Kafeda", emoji: "☕" },
  { id: "transport", label: "Transportda", emoji: "🚌" },
  { id: "shifokor", label: "Shifokorda", emoji: "🏥" },
  { id: "telefon", label: "Telefonda", emoji: "📞" },
  { id: "mehmon", label: "Mehmonda", emoji: "🎁" },
  { id: "idora", label: "Davlat idorasida", emoji: "🏛️" },
] as const;

export const LEVELS: Level[] = ["A1", "A2", "B1", "B2"];

// «ё» doim urg'uli, shuning uchun unga belgi qo'yilmaydi
const VOWELS = "аеиоуыэюяАЕИОУЫЭЮЯ";

/** AI qo'ygan urg'u belgilarini bir xil ko'rinishga keltiradi: ◌́ → ', unlidan keyin bo'lmagan ' olib tashlanadi */
export function normalizeStress(s: string): string {
  return s
    .replace(/́/g, "'")
    .replace(/[’`´]/g, "'")
    .replace(/(.)'/g, (m, ch: string) => (VOWELS.includes(ch) ? m : ch));
}

const norm = (s: string) => plain(s).toLowerCase().replace(/ё/g, "е").replace(/[!?.,…—-]/g, "").trim();

/** Matndagi so'z shaklidan lug'at elementini topish */
export function findGloss(text: Pick<PracticeText, "glossary">, token: string): GlossItem | undefined {
  const t = norm(token);
  return text.glossary.find((g) => norm(g.ru) === t || (g.forms ?? []).some((f) => norm(f) === t));
}
