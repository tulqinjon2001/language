"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, AudioLines, Bot, Keyboard, Languages, Loader2, Mic, Send, SkipForward, Sparkles } from "lucide-react";
import type { ChatReply } from "@/app/api/suhbat/route";
import CyrillicKeyboard from "@/components/CyrillicKeyboard";
import { Button, Card, cn, Notice, SpeakButton } from "@/components/ui";
import type { Lesson } from "@/lib/lessons";
import { speak, stopSpeaking } from "@/lib/speech";
import { speechSupported, useSpeechRecognition } from "@/lib/useSpeech";
import { stripStress, withStress } from "@/lib/vocab";

type Msg =
  | { role: "assistant"; content: string; uz: string }
  | { role: "user"; content: string; correction?: ChatReply["correction"] };

export default function Chat({ l, onFinish }: { l: Lesson; onFinish: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [showUz, setShowUz] = useState<Record<number, boolean>>({});
  const [kb, setKb] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const { listen, stop, listening, interim, error: micError } = useSpeechRecognition();
  const voiceRef = useRef(false);
  const submitRef = useRef<(t: string) => void>(() => {});
  const started = useRef(false);

  function toggleVoice() {
    const on = !voiceMode;
    setVoiceMode(on);
    voiceRef.current = on;
    if (on) {
      // oxirgi AI gapini qayta aytib, so'ng tinglaymiz
      const last = [...msgs].reverse().find((m) => m.role === "assistant");
      if (last) speak(last.content, 0.85, () => voiceRef.current && listen((t) => submitRef.current(t)));
      else listen((t) => submitRef.current(t));
    } else {
      stopSpeaking();
      stop();
    }
  }
  const endRef = useRef<HTMLDivElement>(null);

  async function send(history: Msg[]) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/suhbat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: l.id,
          messages: history.map((m) => ({ role: m.role, content: stripStress(m.content) })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "AI javob bermadi.");
      const r = data as ChatReply;
      setMsgs((ms) => {
        const copy = [...ms];
        // tuzatishni o'quvchining oxirgi xabariga biriktiramiz
        const last = copy[copy.length - 1];
        if (last?.role === "user" && r.correction) copy[copy.length - 1] = { ...last, correction: r.correction };
        return [...copy, { role: "assistant", content: r.reply, uz: r.translation }];
      });
      // ovozli rejimda AI gapirib bo'lgach mikrofon o'zi yoqiladi
      speak(r.reply, 0.85, () => {
        if (voiceRef.current && !r.finished) listen((t) => submitRef.current(t));
      });
      if (r.finished) setFinished(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik yuz berdi.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    send([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, busy]);

  function submit(text: string) {
    const t = text.trim();
    if (!t || busy || finished) return;
    const next: Msg[] = [...msgs, { role: "user", content: t }];
    setMsgs(next);
    setInput("");
    send(next);
  }
  useEffect(() => {
    submitRef.current = submit;
  });

  useEffect(() => () => stopSpeaking(), []);

  return (
    <>
      <div className="mb-4">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
          AI bilan suhbat <Sparkles className="size-5 text-brand-500" />
        </h2>
        <p className="mt-1 text-muted">Darsda o&apos;rganganlaringizni jonli suhbatda ishlating. Xato qilsangiz, AI o&apos;zbekcha tushuntiradi. 4–6 ta xabar yetarli.</p>
      </div>

      <Card className="p-0 sm:p-0">
        <div className="flex items-center gap-3 border-b border-line px-5 py-3 sm:px-6">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
            <Bot className="size-5" />
          </span>
          <div className="min-w-0 text-sm">
            <div className="font-semibold">{l.place}</div>
            <div className="truncate text-muted">{l.goal}</div>
          </div>
        </div>

        <div className="max-h-[52vh] min-h-64 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
          {msgs.map((m, i) =>
            m.role === "assistant" ? (
              <div key={i} className="flex items-end gap-2">
                <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-surface-2 px-4 py-3">
                  <div className="text-[17px] leading-relaxed">{withStress(m.content)}</div>
                  {showUz[i] && <div className="mt-1 text-sm text-muted">{m.uz}</div>}
                  <div className="mt-2 flex gap-1">
                    <SpeakButton text={m.content} size="sm" />
                    <button
                      onClick={() => setShowUz((s) => ({ ...s, [i]: !s[i] }))}
                      aria-label="Tarjima"
                      title="Tarjima"
                      className={cn("grid size-8 place-items-center rounded-full transition", showUz[i] ? "bg-brand-100 text-brand-700 dark:bg-brand-500/25 dark:text-brand-200" : "text-muted hover:bg-surface-3")}
                    >
                      <Languages className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div key={i} className="flex flex-col items-end gap-1.5">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-3 text-[17px] text-white dark:bg-brand-500 dark:text-brand-950">{m.content}</div>
                {m.correction && (
                  <div className="max-w-[85%] rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-500/25 dark:bg-amber-500/10">
                    <div>
                      <span className="text-rose-600 line-through dark:text-rose-400">{m.correction.original}</span>
                      <span className="mx-1.5 text-subtle">→</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">{withStress(m.correction.corrected)}</span>
                    </div>
                    <div className="mt-1 text-muted">{m.correction.explanation}</div>
                  </div>
                )}
              </div>
            ),
          )}
          {busy && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="size-4 animate-spin" /> AI yozmoqda…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="space-y-3 border-t border-line p-4 sm:px-6">
          {voiceMode && !finished && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-brand-50 px-4 py-2.5 text-sm text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
              <span className="flex items-center gap-2">
                <AudioLines className="size-4" />
                {busy ? "AI o'ylayapti…" : listening ? (interim ? `«${interim}» — 3 soniya jim tursangiz yuboraman` : "Eshityapman — ruscha gapiring…") : "AI gapiryapti… so'ng mikrofon yoqiladi"}
              </span>
              {!listening && !busy && (
                <button type="button" onClick={() => listen((t) => submitRef.current(t))} className="font-semibold underline">
                  Gapirish
                </button>
              )}
            </div>
          )}
          {(error || micError) && <Notice>{error ?? micError}</Notice>}
          {error && !msgs.length && (
            <Button variant="secondary" size="sm" onClick={() => send([])}>
              Qayta urinish
            </Button>
          )}
          {finished ? (
            <Button size="lg" block onClick={onFinish} iconRight={<ArrowRight className="size-5" />}>
              Darsni yakunlash
            </Button>
          ) : (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(input);
                }}
                className="flex gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={busy}
                  lang="ru"
                  maxLength={300}
                  autoComplete="off"
                  placeholder="Ruscha javob yozing…"
                  aria-label="Xabar"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-4 text-[16px] transition outline-none placeholder:text-subtle focus:border-brand-400 focus:bg-surface focus:ring-4 focus:ring-brand-500/10"
                />
                {speechSupported() && (
                  <button
                    type="button"
                    onClick={toggleVoice}
                    aria-pressed={voiceMode}
                    aria-label="Ovozli suhbat rejimi"
                    title="Ovozli suhbat rejimi (qo'lsiz)"
                    className={cn("grid size-12 shrink-0 place-items-center rounded-xl border transition", voiceMode ? "border-brand-400 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "border-line text-muted hover:bg-surface-2")}
                  >
                    <AudioLines className="size-5" />
                  </button>
                )}
                {speechSupported() && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      listen((t) => submit(t));
                    }}
                    disabled={busy}
                    aria-label="Gapirib javob berish"
                    title="Gapirib javob berish"
                    className={cn("grid size-12 shrink-0 place-items-center rounded-xl transition", listening ? "animate-pulse bg-rose-500 text-white" : "border border-line text-muted hover:bg-surface-2")}
                  >
                    <Mic className="size-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setKb((k) => !k)}
                  aria-pressed={kb}
                  aria-label="Kirill klaviaturasi"
                  className={cn("hidden size-12 shrink-0 place-items-center rounded-xl border transition sm:grid", kb ? "border-brand-400 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "border-line text-muted hover:bg-surface-2")}
                >
                  <Keyboard className="size-5" />
                </button>
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Yuborish"
                  className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-50 dark:bg-brand-500 dark:text-brand-950"
                >
                  <Send className="size-5" />
                </button>
              </form>
              {kb && <CyrillicKeyboard onKey={(ch) => setInput((s) => s + ch)} onBackspace={() => setInput((s) => s.slice(0, -1))} />}
            </>
          )}
        </div>
      </Card>

      {!finished && (
        <div className="mt-4 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onFinish} icon={<SkipForward className="size-4" />}>
            Suhbatni o&apos;tkazib, darsni yakunlash
          </Button>
        </div>
      )}
    </>
  );
}
