import { allWords, dayKey, Progress } from "./progress";
import { isDue } from "./srs";

export function dueIds(p: Progress, now: number, topic?: string): string[] {
  return allWords(p)
    .filter((w) => (!topic || w.topic === topic) && p.cards[w.id] && isDue(p.cards[w.id], now))
    .sort((a, b) => p.cards[a.id].due - p.cards[b.id].due)
    .map((w) => w.id);
}

export function newLeftToday(p: Progress, now: number): number {
  return Math.max(0, p.settings.newLimit - (p.newPerDay[dayKey(now)] ?? 0));
}

export function newIds(p: Progress, limit: number, topic?: string): string[] {
  return allWords(p)
    .filter((w) => (!topic || w.topic === topic) && !p.cards[w.id])
    .slice(0, limit)
    .map((w) => w.id);
}

/**
 * Sessiya navbati: avval vaqti kelgan so'zlar (matnlardan qo'shilganlar ham), keyin yangilari.
 * Mavzu tanlangan bo'lsa, kunlik limitdan qat'i nazar o'sha mavzudan yangi so'zlar beriladi.
 */
export function buildQueue(p: Progress, now: number, topic?: string): string[] {
  const due = dueIds(p, now, topic).slice(0, 100);
  const limit = topic ? p.settings.newLimit : newLeftToday(p, now);
  return [...due, ...newIds(p, limit, topic)];
}
