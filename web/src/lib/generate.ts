import { learnerProfile, Progress, saveGenText } from "./progress";
import { GenOptions, PracticeText, SITUATIONS } from "./texts";

/** AI dan o'quvchining zaif joylariga mos yangi matn so'raydi va saqlaydi. Matn id sini qaytaradi. */
export async function createText(p: Progress, opts: GenOptions): Promise<string> {
  // "Tasodifiy" tanlansa, vaziyatni shu yerda tanlaymiz: AI har safar bir xil joyni tanlamasin
  const pool = SITUATIONS.filter((s) => s.id !== "auto");
  const situation = opts.situation === "auto" ? pool[Math.floor(Math.random() * pool.length)].id : opts.situation;

  const res = await fetch("/api/matn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...opts, situation, profile: learnerProfile(p, opts.topic) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Matn yaratib bo'lmadi.");

  const now = Date.now();
  const text: PracticeText = {
    id: `t${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    place: data.place,
    emoji: data.emoji,
    level: opts.level,
    lines: data.lines,
    reference: data.reference,
    glossary: data.glossary,
    focus: data.focus ?? [],
    grammarNote: data.grammarNote,
    opts,
    createdAt: now,
  };
  saveGenText(text);
  return text.id;
}
