"use client";

import { useCallback, useRef, useState } from "react";

// Brauzerning nutqni tanish imkoniyati (Chrome, Edge). Ovoz brauzer xizmati orqali matnga aylanadi.

type Recognition = {
  lang: string;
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

export function useSpeechRecognition() {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);

  const listen = useCallback((onText: (text: string) => void) => {
    const Ctor = getCtor();
    if (!Ctor) {
      setError("Brauzeringiz ovozni tanimaydi. Chrome yoki Edge'dan foydalaning.");
      return;
    }
    rec.current?.stop();
    const r = new Ctor();
    r.lang = "ru-RU";
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      onText(text);
    };
    r.onerror = (e) => {
      setError(
        e.error === "not-allowed"
          ? "Mikrofonga ruxsat berilmagan. Brauzer sozlamalarida ruxsat bering."
          : e.error === "no-speech"
            ? "Ovoz eshitilmadi, qaytadan urinib ko'ring."
            : "Ovozni tanib bo'lmadi.",
      );
    };
    r.onend = () => setListening(false);
    setError(null);
    setListening(true);
    rec.current = r;
    r.start();
  }, []);

  const stop = useCallback(() => {
    rec.current?.stop();
    setListening(false);
  }, []);

  return { listen, stop, listening, error };
}
