import { LESSONS } from "./lessons";
import type { Progress } from "./progress";

/** Dars holati: tugatilgan, navbatdagi (ochiq) yoki qulflangan */
export function lessonState(p: Progress, i: number): "done" | "current" | "locked" {
  const l = LESSONS[i];
  if (p.lessons[l.id]) return "done";
  if (i === 0 || p.lessons[LESSONS[i - 1].id]) return "current";
  // darajani aniqlash testidan A1 yoki undan yuqori natija olgan bo'lsa, barcha A1 darslari ochiq
  if (p.placement && p.placement.level !== "A0") return "current";
  return "locked";
}

/** Keyingi o'tilmagan dars (yoki null, hammasi tugagan bo'lsa) */
export function nextLessonIndex(p: Progress): number | null {
  const i = LESSONS.findIndex((l) => !p.lessons[l.id]);
  return i === -1 ? null : i;
}
