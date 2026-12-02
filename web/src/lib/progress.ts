// Foydalanuvchi progressi: brauzerda (localStorage) saqlanadi.
// Keyingi bosqichda ma'lumotlar bazasi bilan sinxronlanadi.

import { useSyncExternalStore } from "react";
import { CardState, Grade, newCard, review } from "./srs";
import type { Level, PracticeText } from "./texts";
import type { Placement, TestLevel } from "./placement";
import { MY_TOPIC, plain, TOPICS, Word, WORD_BY_ID, WORDS } from "./vocab";

export type Direction = "ru-uz" | "uz-ru";

export type Mistake = { ru: string; yours: string; correct: string; explanation: string; at: number };

const MAX_MISTAKES = 40;
const MAX_TEXTS = 30;

export type Progress = {
  version: 1;
  cards: Record<string, CardState>;
  xp: number;
  daily: Record<string, number>; // "YYYY-MM-DD" → o'sha kungi XP
  newPerDay: Record<string, number>; // kunlik yangi so'zlar soni
  bestStreak: number;
  unlocked: Record<string, number>; // yutuq id → ochilgan vaqt
  customWords: Record<string, Word>; // matnlardan qo'shilgan so'zlar
  attempts: Record<string, { score: number; at: number }>; // matn id → eng yaxshi natija
  genTexts: Record<string, PracticeText>; // AI yaratgan matnlar
  verbStats: Record<string, { right: number; wrong: number }>; // fe'l mashqlari natijalari
  caseStats: Record<string, { right: number; wrong: number }>; // kelishik mashqlari (kelishik va ot bo'yicha)
  lessons: Record<string, { best: number; at: number }>; // tugatilgan darslar: eng yaxshi natija (%)
  placement: { level: Placement; at: number; scores: Partial<Record<TestLevel, number>> } | null; // darajani aniqlash testi
  mistakes: Mistake[]; // tarjimadagi so'nggi xatolar (eng yangisi birinchi)
  settings: {
    dailyGoal: number;
    newLimit: number;
    direction: Direction;
    autoSpeak: boolean;
  };
};

const KEY = "russkiy:progress:v1";

function empty(): Progress {
  return {
    version: 1,
    cards: {},
    xp: 0,
    daily: {},
    newPerDay: {},
    bestStreak: 0,
    unlocked: {},
    customWords: {},
    attempts: {},
    genTexts: {},
    verbStats: {},
    caseStats: {},
    lessons: {},
    placement: null,
    mistakes: [],
    settings: { dailyGoal: 50, newLimit: 10, direction: "ru-uz", autoSpeak: true },
  };
}

export function dayKey(t: number): string {
  const d = new Date(t);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// ---------- store ----------

let cache: Progress | null = null;
const listeners = new Set<() => void>();

function load(): Progress {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Progress;
      const base = empty();
      cache = { ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } };
      return cache;
    }
  } catch {
    // buzilgan ma'lumot: noldan boshlaymiz
  }
  cache = empty();
  return cache;
}

function emit() {
  listeners.forEach((l) => l());
}

function save(p: Progress) {
  cache = p;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // xotira to'lgan bo'lishi mumkin
  }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Server tomonda null qaytadi, brauzerda haqiqiy progress */
export function useProgress(): Progress | null {
  return useSyncExternalStore(subscribe, load, () => null);
}

export function updateSettings(patch: Partial<Progress["settings"]>) {
  const p = load();
  save({ ...p, settings: { ...p.settings, ...patch } });
}

export function resetProgress() {
  save(empty());
}

// ---------- XP va darajalar ----------

export function xpForGrade(isNew: boolean, grade: Grade): number {
  if (grade === 0) return 1;
  if (isNew) return 10;
  return grade === 1 ? 3 : 5;
}

/** L-daraja boshlanishi: 50·L·(L−1) XP */
export function levelInfo(xp: number) {
  let level = 1;
  while (50 * (level + 1) * level <= xp) level++;
  const start = 50 * level * (level - 1);
  const next = 50 * (level + 1) * level;
  return { level, into: xp - start, need: next - start };
}

export function streak(p: Progress, now: number): number {
  let count = 0;
  const d = new Date(now);
  // bugun hali mashq qilinmagan bo'lsa, kechadan hisoblaymiz
  if (!p.daily[dayKey(d.getTime())]) d.setDate(d.getDate() - 1);
  while (p.daily[dayKey(d.getTime())]) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

// ---------- so'zlar (asosiy + foydalanuvchiniki) ----------

export function allWords(p: Progress): Word[] {
  return [...WORDS, ...Object.values(p.customWords)];
}

export function wordById(p: Progress, id: string): Word | undefined {
  return WORD_BY_ID[id] ?? p.customWords[id];
}

const normRu = (s: string) => plain(s).toLowerCase().replace(/ё/g, "е").replace(/[!?.,…]/g, "").trim();

/**
 * So'zlarni o'rganish ro'yxatiga qo'shadi. Asosiy lug'atda bor so'z takrorlash navbatiga qo'yiladi,
 * yo'q bo'lsa "Mening so'zlarim" ga yangi so'z sifatida qo'shiladi. Qo'shilganlar soni qaytadi.
 */
export function addWords(items: { ru: string; uz: string; ex?: Word["ex"] }[], now: number): Word[] {
  const p = load();
  const cards = { ...p.cards };
  const custom = { ...p.customWords };
  const existing = new Map(allWords(p).map((w) => [normRu(w.ru), w]));
  const added: Word[] = [];

  for (const it of items) {
    const key = normRu(it.ru);
    if (!key) continue;
    let w = existing.get(key);
    if (!w) {
      w = { id: `mening-${key.replace(/\s+/g, "-")}`, ru: it.ru, uz: it.uz, topic: MY_TOPIC.id, ex: it.ex };
      custom[w.id] = w;
      existing.set(key, w);
    }
    // so'z bugun takrorlashga tushadi
    const c = cards[w.id];
    cards[w.id] = c ? { ...c, due: Math.min(c.due, now) } : { ...newCard(now) };
    added.push(w);
  }
  save({ ...p, cards, customWords: custom });
  return added;
}

export function removeCustomWord(id: string) {
  const p = load();
  const custom = { ...p.customWords };
  const cards = { ...p.cards };
  delete custom[id];
  delete cards[id];
  save({ ...p, customWords: custom, cards });
}

export function recordAttempt(textId: string, score: number, mistakes: Omit<Mistake, "at">[], now: number) {
  const p = load();
  const prev = p.attempts[textId];
  const gained = Math.round(score / 5); // 100 ball → 20 XP
  const today = dayKey(now);
  save({
    ...p,
    xp: p.xp + gained,
    daily: { ...p.daily, [today]: (p.daily[today] ?? 0) + gained },
    attempts: { ...p.attempts, [textId]: { score: Math.max(score, prev?.score ?? 0), at: now } },
    // eng so'nggi xatolar keyingi matnni yaratishda hisobga olinadi
    mistakes: [...mistakes.map((m) => ({ ...m, at: now })), ...p.mistakes].slice(0, MAX_MISTAKES),
  });
  return gained;
}

export function saveGenText(t: PracticeText) {
  const p = load();
  const all = { ...p.genTexts, [t.id]: t };
  // eng eski matnlarni o'chiramiz
  const ids = Object.values(all).sort((a, b) => b.createdAt - a.createdAt).map((x) => x.id);
  for (const id of ids.slice(MAX_TEXTS)) delete all[id];
  save({ ...p, genTexts: all });
}

/**
 * Fe'l mashqidagi bitta javob: XP, fe'l statistikasi va (xato bo'lsa) AI matnlar uchun xatolar ro'yxati.
 * Qaytadi: olingan XP.
 */
export function recordVerbAnswer(verbId: string, ok: boolean, mistake: Omit<Mistake, "at"> | null, now: number): number {
  const p = load();
  const gained = ok ? 3 : 1;
  const today = dayKey(now);
  const st = p.verbStats[verbId] ?? { right: 0, wrong: 0 };
  save({
    ...p,
    xp: p.xp + gained,
    daily: { ...p.daily, [today]: (p.daily[today] ?? 0) + gained },
    verbStats: { ...p.verbStats, [verbId]: ok ? { ...st, right: st.right + 1 } : { ...st, wrong: st.wrong + 1 } },
    mistakes: mistake ? [{ ...mistake, at: now }, ...p.mistakes].slice(0, MAX_MISTAKES) : p.mistakes,
  });
  return gained;
}

/** Kelishik mashqidagi bitta javob. Statistikalar kelishik ("case:acc") va ot ("noun:dom") bo'yicha yuritiladi. */
export function recordCaseAnswer(caseId: string, nounId: string, ok: boolean, mistake: Omit<Mistake, "at"> | null, now: number): number {
  const p = load();
  const gained = ok ? 3 : 1;
  const today = dayKey(now);
  const stats = { ...p.caseStats };
  for (const key of [`case:${caseId}`, `noun:${nounId}`]) {
    const st = stats[key] ?? { right: 0, wrong: 0 };
    stats[key] = ok ? { ...st, right: st.right + 1 } : { ...st, wrong: st.wrong + 1 };
  }
  save({
    ...p,
    xp: p.xp + gained,
    daily: { ...p.daily, [today]: (p.daily[today] ?? 0) + gained },
    caseStats: stats,
    mistakes: mistake ? [{ ...mistake, at: now }, ...p.mistakes].slice(0, MAX_MISTAKES) : p.mistakes,
  });
  return gained;
}

export function deleteGenText(id: string) {
  const p = load();
  const all = { ...p.genTexts };
  delete all[id];
  save({ ...p, genTexts: all });
}

// ---------- statistika ----------

export function stats(p: Progress) {
  const cards = Object.values(p.cards);
  const learned = cards.filter((c) => c.reps > 0 || c.interval > 0).length;
  const mastered = cards.filter((c) => c.interval >= 21).length;
  return { seen: cards.length, learned, mastered, total: allWords(p).length };
}

export function topicProgress(p: Progress, topicId: string) {
  const words = allWords(p).filter((w) => w.topic === topicId);
  const learned = words.filter((w) => (p.cards[w.id]?.reps ?? 0) > 0).length;
  return { learned, total: words.length };
}

// ---------- yutuqlar ----------

export type Achievement = {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  check: (p: Progress, now: number) => boolean;
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first", emoji: "🌱", title: "Birinchi qadam", desc: "Birinchi so'zni o'rgandingiz", check: (p) => stats(p).learned >= 1 },
  { id: "words10", emoji: "📗", title: "10 so'z", desc: "10 ta so'z o'rgandingiz", check: (p) => stats(p).learned >= 10 },
  { id: "words50", emoji: "📘", title: "50 so'z", desc: "50 ta so'z o'rgandingiz", check: (p) => stats(p).learned >= 50 },
  { id: "words100", emoji: "📙", title: "100 so'z", desc: "100 ta so'z o'rgandingiz", check: (p) => stats(p).learned >= 100 },
  { id: "wordsAll", emoji: "🏆", title: "Lug'at ustasi", desc: "Barcha so'zlarni o'rgandingiz", check: (p) => stats(p).learned >= WORDS.length },
  { id: "topic", emoji: "🎯", title: "Mavzu yopildi", desc: "Bitta mavzuni to'liq o'rgandingiz", check: (p) => TOPICS.some((t) => { const tp = topicProgress(p, t.id); return tp.learned === tp.total; }) },
  { id: "goal", emoji: "✅", title: "Maqsadga erishdim", desc: "Kunlik maqsadni bajardingiz", check: (p) => Object.values(p.daily).some((x) => x >= p.settings.dailyGoal) },
  { id: "streak3", emoji: "🔥", title: "3 kun ketma-ket", desc: "3 kun uzluksiz mashq", check: (p, now) => Math.max(p.bestStreak, streak(p, now)) >= 3 },
  { id: "streak7", emoji: "⚡", title: "Bir hafta", desc: "7 kun uzluksiz mashq", check: (p, now) => Math.max(p.bestStreak, streak(p, now)) >= 7 },
  { id: "streak30", emoji: "👑", title: "Bir oy", desc: "30 kun uzluksiz mashq", check: (p, now) => Math.max(p.bestStreak, streak(p, now)) >= 30 },
  { id: "master10", emoji: "💎", title: "Mustahkam xotira", desc: "10 ta so'z 3 haftadan ko'p esda", check: (p) => stats(p).mastered >= 10 },
  { id: "lesson1", emoji: "🎓", title: "Birinchi dars", desc: "Birinchi darsni tugatdingiz", check: (p) => Object.keys(p.lessons).length >= 1 },
  { id: "lessonsA1", emoji: "🏅", title: "A1 kursi", desc: "Barcha A1 darslarini tugatdingiz", check: (p) => Object.keys(p.lessons).length >= 12 },
  { id: "xp500", emoji: "⭐", title: "500 XP", desc: "500 XP to'pladingiz", check: (p) => p.xp >= 500 },
  { id: "xp2000", emoji: "🌟", title: "2000 XP", desc: "2000 XP to'pladingiz", check: (p) => p.xp >= 2000 },
];

// ---------- asosiy amal: kartochkaga javob ----------

export function answerCard(
  wordId: string,
  grade: Grade,
  now: number,
): { xp: number; unlocked: Achievement[] } {
  const p = load();
  const prev = p.cards[wordId];
  // so'z birinchi marta to'g'ri topilsa: "yangi so'z o'rganildi" (+10 XP)
  const firstSuccess = !prev || (prev.reps === 0 && prev.interval === 0 && prev.lapses === 0);
  const card = review(prev ?? newCard(now), grade, now);
  const gained = xpForGrade(firstSuccess, grade);
  const today = dayKey(now);

  const next: Progress = {
    ...p,
    cards: { ...p.cards, [wordId]: card },
    xp: p.xp + gained,
    daily: { ...p.daily, [today]: (p.daily[today] ?? 0) + gained },
    newPerDay: prev ? p.newPerDay : { ...p.newPerDay, [today]: (p.newPerDay[today] ?? 0) + 1 },
  };
  next.bestStreak = Math.max(next.bestStreak, streak(next, now));

  const unlocked = unlockAchievements(next, now);
  save(next);
  return { xp: gained, unlocked };
}

/** Yangi ochilgan yutuqlarni belgilaydi (next obyektini o'zgartiradi) va ro'yxatini qaytaradi */
function unlockAchievements(next: Progress, now: number): Achievement[] {
  const unlocked: Achievement[] = [];
  const u = { ...next.unlocked };
  for (const a of ACHIEVEMENTS) {
    if (!u[a.id] && a.check(next, now)) {
      u[a.id] = now;
      unlocked.push(a);
    }
  }
  next.unlocked = u;
  return unlocked;
}

/**
 * Darsni yakunlash: XP (20 + natija/5), so'zlarni kartochkalarga qo'shish, eng yaxshi natijani saqlash.
 * Qaytadi: olingan XP va yangi yutuqlar.
 */
export function completeLesson(
  lessonId: string,
  score: number,
  words: { ru: string; uz: string }[],
  now: number,
): { xp: number; unlocked: Achievement[] } {
  addWords(words, now);
  const p = load();
  const prev = p.lessons[lessonId];
  const gained = (prev ? 5 : 20) + Math.round(score / 5);
  const today = dayKey(now);
  const next: Progress = {
    ...p,
    xp: p.xp + gained,
    daily: { ...p.daily, [today]: (p.daily[today] ?? 0) + gained },
    lessons: { ...p.lessons, [lessonId]: { best: Math.max(score, prev?.best ?? 0), at: now } },
  };
  next.bestStreak = Math.max(next.bestStreak, streak(next, now));
  const unlocked = unlockAchievements(next, now);
  save(next);
  return { xp: gained, unlocked };
}

// ---------- o'quvchi profili: AI matn yaratishi uchun ----------

export type LearnerProfile = {
  weakWords: string[]; // "ru = uz"
  knownWords: string[];
  mistakes: string[];
  topicWords: string[];
};

const LEVEL_RANK: Level[] = ["A1", "A2", "B1", "B2"];

/** Tavsiya etilgan daraja: o'rganilgan so'zlar soni va darajani aniqlash testining kattarog'i */
export function suggestedLevel(p: Progress): Level {
  const { learned } = stats(p);
  const byWords: Level = learned < 120 ? "A1" : learned < 350 ? "A2" : learned < 700 ? "B1" : "B2";
  const byTest: Level = !p.placement || p.placement.level === "A0" ? "A1" : p.placement.level;
  return LEVEL_RANK[Math.max(LEVEL_RANK.indexOf(byWords), LEVEL_RANK.indexOf(byTest))];
}

export function savePlacement(level: Placement, scores: Partial<Record<TestLevel, number>>, now: number) {
  const p = load();
  save({ ...p, placement: { level, scores, at: now } });
}

export function learnerProfile(p: Progress, topic: string): LearnerProfile {
  const words = allWords(p);
  const weakness = (w: Word) => {
    const c = p.cards[w.id];
    if (!c) return 0;
    let s = c.lapses * 2 + Math.max(0, 2.5 - c.ease) * 4;
    if (c.reps === 0) s += 1.5; // matndan qo'shilgan yoki hali o'rganilmagan
    if (w.topic === MY_TOPIC.id && c.reps < 2) s += 1;
    if (topic !== "auto" && w.topic === topic) s += 1;
    return s;
  };
  const weakWords = words
    .map((w) => ({ w, s: weakness(w) }))
    .filter((x) => x.s > 0.5)
    .sort((a, b) => b.s - a.s)
    .slice(0, 12)
    .map(({ w }) => `${plain(w.ru)} = ${w.uz}`);

  const knownWords = words
    .filter((w) => (p.cards[w.id]?.reps ?? 0) > 0)
    .slice(0, 80)
    .map((w) => plain(w.ru));

  const topicWords =
    topic !== "auto"
      ? words.filter((w) => w.topic === topic).slice(0, 20).map((w) => `${plain(w.ru)} = ${w.uz}`)
      : [];

  const mistakes = p.mistakes
    .slice(0, 8)
    .map((m) => `"${m.ru}": learner wrote "${m.yours || "(skipped)"}", correct "${m.correct}" (${m.explanation})`);

  return { weakWords, knownWords, mistakes, topicWords };
}
