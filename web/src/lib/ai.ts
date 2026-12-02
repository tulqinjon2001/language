import "server-only";
import { google } from "@ai-sdk/google";

// Gemini modeli .env.local dagi GEMINI_MODEL orqali almashtiriladi
export const model = google(process.env.GEMINI_MODEL || "gemini-3.5-flash");
// Asosiy model band (503) yoki javob bermasa, shu yengil modelga o'tamiz
export const fallbackModel = google(process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite");

type Model = typeof model;

/** Tez javob kerak bo'lgan joylar (suhbat) uchun: modelning "o'ylash" vaqtini kamaytiradi */
export const fastOptions = {
  google: { thinkingConfig: { thinkingLevel: "minimal" as const } },
};

/**
 * Strukturali (JSON) javob so'raladigan og'irroq chaqiruvlar uchun: o'ylashni cheklaydi,
 * qayta urinishlarni kamaytiradi va so'rov osilib qolmasligi uchun timeout qo'yadi.
 */
export function structuredOptions(timeoutMs = 60_000, maxRetries = 1) {
  return {
    providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" as const } } },
    maxRetries,
    abortSignal: AbortSignal.timeout(timeoutMs),
  };
}

type Options = ReturnType<typeof structuredOptions>;

function errorText(e: unknown): string {
  if (!(e instanceof Error)) return "";
  const any = e as Error & { statusCode?: number; lastError?: unknown };
  return [e.name, e.message, any.statusCode ?? "", errorText(any.lastError)].join(" ");
}

/** Server band / javob bermayapti — boshqa model bilan urinib ko'rishga arziydi */
function isUnavailable(e: unknown): boolean {
  return /503|500|overload|high demand|unavailable|timeout|abort/i.test(errorText(e));
}

/**
 * Avval asosiy model bilan (qisqa timeout, takrorlashsiz) urinadi.
 * U band bo'lsa yoki kechiksa, zaxira modelga o'tadi.
 */
export async function withFallback<T>(run: (m: Model, opts: Options) => Promise<T>): Promise<T> {
  try {
    return await run(model, structuredOptions(30_000, 0));
  } catch (e) {
    if (!isUnavailable(e)) throw e;
    console.warn("Asosiy Gemini modeli band, zaxira modelga o'tilmoqda:", errorText(e).slice(0, 200));
    return await run(fallbackModel, structuredOptions(45_000, 1));
  }
}

export function missingKey(): Response | null {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return null;
  return Response.json(
    { error: "Gemini API kaliti sozlanmagan. web/.env.local fayliga GOOGLE_GENERATIVE_AI_API_KEY ni qo'shing." },
    { status: 503 },
  );
}

export function aiError(e: unknown): Response {
  console.error("Gemini xatosi:", e);
  const msg = errorText(e);
  const quota = /quota|429|rate limit/i.test(msg);
  const busy = isUnavailable(e);
  return Response.json(
    {
      error: quota
        ? "Gemini limiti tugadi, birozdan keyin urinib ko'ring."
        : busy
          ? "Gemini serverlari hozir band. Bir ozdan keyin qayta urinib ko'ring."
          : "AI bilan bog'lanib bo'lmadi. Qayta urinib ko'ring.",
    },
    { status: 502 },
  );
}
