import { plain } from "./vocab";

let ruVoice: SpeechSynthesisVoice | null | undefined;

function pickVoice(): SpeechSynthesisVoice | null {
  if (ruVoice !== undefined && ruVoice !== null) return ruVoice;
  const voices = window.speechSynthesis.getVoices();
  const ru = voices.filter((v) => v.lang.toLowerCase().startsWith("ru"));
  // tabiiyroq (onlayn) ovozlarni afzal ko'ramiz
  ruVoice = ru.find((v) => /natural|online|google/i.test(v.name)) ?? ru[0] ?? null;
  return ruVoice;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, rate = 0.85) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(plain(text).replace("...", ""));
  u.lang = "ru-RU";
  u.rate = rate;
  const v = pickVoice();
  if (v) u.voice = v;
  synth.speak(u);
}
