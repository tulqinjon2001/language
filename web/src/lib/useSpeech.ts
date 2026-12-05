"use client";

import { useCallback, useRef, useState } from "react";

// Brauzerning nutqni tanish imkoniyati (Chrome, Edge). Ovoz brauzer xizmati orqali matnga aylanadi.

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function getCtor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechSupported(): boolean {
  return getCtor() !== null;
}

const SILENCE_MS = 3000; // shuncha jimlikdan keyin gap tugagan deb hisoblanadi

export function useSpeechRecognition() {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const listen = useCallback((onText: (text: string) => void, silenceMs = SILENCE_MS) => {
    const Ctor = getCtor();
    if (!Ctor) {
      setError("Brauzeringiz ovozni tanimaydi. Chrome yoki Edge'dan foydalaning.");
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    rec.current?.stop();
    const r = new Ctor();
    r.lang = "ru-RU";
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    let text = "";
    let delivered = false;
    const deliver = () => {
      if (timer.current) clearTimeout(timer.current);
      if (delivered) return;
      delivered = true;
      const t = text.trim();
      if (t) onText(t);
    };
    r.onresult = (e) => {
      text = Array.from(e.results)
        .map((x) => x[0]?.transcript ?? "")
        .join(" ");
      setInterim(text);
      // har yangi so'zda 3 soniyalik kutishni qaytadan boshlaymiz
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        deliver();
        r.stop();
      }, silenceMs);
    };
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      setError(
        e.error === "not-allowed"
          ? "Mikrofonga ruxsat berilmagan. Brauzer sozlamalarida ruxsat bering."
          : e.error === "no-speech"
            ? "Ovoz eshitilmadi, qaytadan urinib ko'ring."
            : "Ovozni tanib bo'lmadi.",
      );
    };
    r.onend = () => {
      deliver();
      setListening(false);
      setInterim("");
    };
    setError(null);
    setInterim("");
    setListening(true);
    rec.current = r;
    r.start();
  }, []);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    rec.current?.stop();
    setListening(false);
  }, []);

  return { listen, stop, listening, interim, error };
}
