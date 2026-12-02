// Oraliqli takrorlash (SM-2 ga asoslangan, soddalashtirilgan)

export type Grade = 0 | 1 | 2 | 3; // 0 Bilmadim, 1 Qiyin, 2 Yaxshi, 3 Oson

export type CardState = {
  reps: number; // ketma-ket to'g'ri javoblar
  interval: number; // kunlarda
  ease: number;
  due: number; // ms timestamp
  lapses: number;
  firstSeen: number;
};

const DAY = 24 * 60 * 60 * 1000;
const MIN = 60 * 1000;

export function newCard(now: number): CardState {
  return { reps: 0, interval: 0, ease: 2.5, due: now, lapses: 0, firstSeen: now };
}

export function nextInterval(card: CardState, grade: Grade): number {
  if (grade === 0) return 0;
  if (card.reps === 0) return grade === 3 ? 4 : 1;
  if (card.reps === 1) return grade === 1 ? 2 : grade === 2 ? 3 : 7;
  const mult = grade === 1 ? 1.2 : grade === 2 ? card.ease : card.ease * 1.3;
  return Math.max(card.interval + 1, Math.round(card.interval * mult));
}

export function review(card: CardState, grade: Grade, now: number): CardState {
  if (grade === 0) {
    return {
      ...card,
      reps: 0,
      interval: 0,
      lapses: card.lapses + (card.reps > 0 ? 1 : 0),
      ease: Math.max(1.3, card.ease - 0.2),
      due: now + 10 * MIN,
    };
  }
  const interval = nextInterval(card, grade);
  const easeDelta = grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0;
  return {
    ...card,
    reps: card.reps + 1,
    interval,
    ease: Math.max(1.3, card.ease + easeDelta),
    due: now + interval * DAY,
  };
}

/** Kartochka bugun takrorlanishi kerakmi (kun oxirigacha) */
export function isDue(card: CardState, now: number): boolean {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return card.due <= end.getTime();
}

export function formatInterval(days: number): string {
  if (days === 0) return "10 daq";
  if (days < 30) return `${days} kun`;
  if (days < 365) return `${Math.round(days / 30)} oy`;
  return `${(days / 365).toFixed(1)} yil`;
}
