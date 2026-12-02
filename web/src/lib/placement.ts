// Darajani aniqlash testi (placement test): A1 → A2 → B1 → B2, moslashuvchan.
// Urg'u urg'uli unlidan keyin ' bilan belgilanadi.

export type TestLevel = "A1" | "A2" | "B1" | "B2";
export type Placement = "A0" | TestLevel;
export type Skill = "grammar" | "vocab" | "listening";

export type PQuestion = {
  id: string;
  level: TestLevel;
  skill: Skill;
  prompt: string; // o'zbekcha ko'rsatma
  ru?: string; // ruscha gap (___ bo'shliq bilan) yoki tinglanadigan matn
  options: string[];
  answer: string;
};

export const LEVELS_ORDER: TestLevel[] = ["A1", "A2", "B1", "B2"];
export const PASS_MARK = 4; // 6 tadan

export const SKILL_LABEL: Record<Skill, string> = { grammar: "Grammatika", vocab: "Lug'at", listening: "Tinglash" };

const q = (id: string, level: TestLevel, skill: Skill, prompt: string, ru: string | undefined, options: string[]): PQuestion => ({
  id,
  level,
  skill,
  prompt,
  ru,
  options,
  answer: options[0], // birinchi variant to'g'ri; ko'rsatishda aralashtiriladi
});

export const BANK: PQuestion[] = [
  // ---------- A1 ----------
  q("a1-1", "A1", "vocab", "«Rahmat» ruscha qanday?", undefined, ["Спаси'бо", "Пожа'луйста", "Приве'т", "Пока'"]),
  q("a1-2", "A1", "grammar", "Bo'shliqni to'ldiring:", "Она' ___ кни'гу.", ["чита'ет", "чита'ю", "чита'ть", "чита'ешь"]),
  q("a1-3", "A1", "grammar", "Bo'shliqni to'ldiring:", "Э'то ___ ма'ма.", ["моя'", "мой", "моё", "мои'"]),
  q("a1-4", "A1", "listening", "Tinglang. Bu nimani so'rayapti?", "Ско'лько тебе' лет?", ["Yoshing nechada?", "Isming nima?", "Qayerda yashaysan?", "Soat necha?"]),
  q("a1-5", "A1", "grammar", "Bo'shliqni to'ldiring:", "Я живу' в ___.", ["Москве'", "Москва'", "Москву'", "Москвы'"]),
  q("a1-6", "A1", "vocab", "«Qayerda?» ruscha qanday?", undefined, ["Где?", "Кто?", "Что?", "Когда'?"]),
  // ---------- A2 ----------
  q("a2-1", "A2", "grammar", "Bo'shliqni to'ldiring:", "Вчера' Ма'ша ___ в кино'.", ["была'", "был", "бы'ло", "бу'дет"]),
  q("a2-2", "A2", "grammar", "Bo'shliqni to'ldiring:", "У меня' нет ___.", ["бра'та", "брат", "бра'ту", "бра'том"]),
  q("a2-3", "A2", "grammar", "Bo'shliqni to'ldiring:", "Сего'дня я иду' ___ врачу'.", ["к", "в", "на", "с"]),
  q("a2-4", "A2", "grammar", "Bo'shliqni to'ldiring:", "Мы е'дем в Самарка'нд ___ по'езде.", ["на", "в", "с", "к"]),
  q("a2-5", "A2", "listening", "Tinglang. Gapning ma'nosi qaysi?", "За'втра я бу'ду рабо'тать до'ма.", ["Ertaga uyda ishlayman.", "Kecha uyda ishladim.", "Hozir uyda ishlayapman.", "Ertaga ishga boraman."]),
  q("a2-6", "A2", "grammar", "Bo'shliqni to'ldiring:", "Я люблю' гуля'ть ___ друзья'ми.", ["с", "у", "к", "о"]),
  // ---------- B1 ----------
  q("b1-1", "B1", "grammar", "Kitob oxirigacha o'qilgan. Bo'shliqni to'ldiring:", "Я ___ э'ту кни'гу за два дня.", ["прочита'л", "чита'л", "чита'ю", "бу'ду чита'ть"]),
  q("b1-2", "B1", "grammar", "Bo'shliqni to'ldiring:", "Е'сли бы у меня' бы'ло вре'мя, я ___ в теа'тр.", ["пошёл бы", "пойду'", "иду'", "ходи'л"]),
  q("b1-3", "B1", "grammar", "Bo'shliqni to'ldiring:", "Он сказа'л, ___ придёт за'втра.", ["что", "кото'рый", "что'бы", "е'сли"]),
  q("b1-4", "B1", "grammar", "Bo'shliqni to'ldiring:", "Э'то дом, в ___ я живу'.", ["кото'ром", "кото'рый", "кото'рого", "кото'рая"]),
  q("b1-5", "B1", "grammar", "Har kuni piyoda boriladi. Bo'shliqni to'ldiring:", "Ка'ждый день я ___ на рабо'ту пешко'м.", ["хожу'", "иду'", "е'зжу", "пойду'"]),
  q("b1-6", "B1", "listening", "Tinglang. Gapning ma'nosi qaysi?", "Я не смог прийти', потому' что заболе'л.", [
    "Kasal bo'lganim uchun kela olmadim.",
    "Kelmoqchi edim, lekin vaqtim yo'q edi.",
    "Kasal bo'lsam ham keldim.",
    "Ertaga kelaman, chunki sog'man.",
  ]),
  // ---------- B2 ----------
  q("b2-1", "B2", "grammar", "Bo'shliqni to'ldiring:", "Студе'нт, ___ на пе'рвой па'рте, — мой брат.", ["сидя'щий", "сидя'", "сиде'л бы", "сиди'т"]),
  q("b2-2", "B2", "grammar", "Bo'shliqni to'ldiring:", "___ домо'й, я встре'тил дру'га.", ["Возвраща'ясь", "Возвраща'ющийся", "Возвраща'лся", "Возвраща'ться"]),
  q("b2-3", "B2", "grammar", "Bo'shliqni to'ldiring:", "Несмотря' ___ дождь, мы пошли' гуля'ть.", ["на", "о", "в", "за"]),
  q("b2-4", "B2", "grammar", "Bo'shliqni to'ldiring:", "Ему' не хвата'ет ___.", ["вре'мени", "вре'мя", "вре'менем", "времена'"]),
  q("b2-5", "B2", "vocab", "«Muhokama qilmoq» ruscha qaysi?", undefined, ["обсужда'ть", "осужда'ть", "рассужда'ть", "убежда'ть"]),
  q("b2-6", "B2", "grammar", "Bo'shliqni to'ldiring:", "Будь я на твоём ме'сте, я бы ___ ему'.", ["позвони'л", "позвоню'", "звоню'", "звони'т"]),
];

export function questionsFor(level: TestLevel): PQuestion[] {
  return BANK.filter((x) => x.level === level);
}

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Bloklar natijasidan darajani aniqlash: ketma-ket o'tilgan eng yuqori blok */
export function levelFrom(scores: Partial<Record<TestLevel, number>>): Placement {
  let result: Placement = "A0";
  for (const l of LEVELS_ORDER) {
    if ((scores[l] ?? 0) >= PASS_MARK) result = l;
    else break;
  }
  return result;
}

export const LEVEL_INFO: Record<Placement, { title: string; desc: string; next: string }> = {
  A0: {
    title: "Boshlovchi",
    desc: "Siz rus tilini endi boshlayapsiz. Hech qisi yo'q: 1-darsdan boshlab, kuniga 15 daqiqa bilan bir oyda oddiy suhbat qura olasiz.",
    next: "1-darsdan boshlang va har kuni kartochkalarni takrorlang.",
  },
  A1: {
    title: "Boshlang'ich (A1)",
    desc: "Oddiy iboralarni tushunasiz: salomlashish, tanishish, kundalik so'zlar. Endi grammatikani mustahkamlab, gapirishni ko'paytirish kerak.",
    next: "A1 darslari ochildi: tanish mavzularni tez o'tib, 7-darsdan (fe'llar) jiddiyroq shug'ullaning.",
  },
  A2: {
    title: "Elementar (A2)",
    desc: "Kundalik vaziyatlarda gaplasha olasiz, o'tgan va kelasi zamonni bilasiz. Kelishiklar va fe'l turlari sizning keyingi bosqichingiz.",
    next: "Grammatika bo'limida kelishiklar va fe'llarni mashq qiling, AI matnlarni A2 darajada ishlang.",
  },
  B1: {
    title: "O'rta (B1)",
    desc: "Erkin suhbat qura olasiz va murakkab gaplarni tushunasiz. Endi lug'atni kengaytirish va aniqlikni oshirish vaqti.",
    next: "AI matnlarni B1 darajada ishlang va «Zaif joylarim» rejimidan foydalaning.",
  },
  B2: {
    title: "O'rtadan yuqori (B2)",
    desc: "Rus tilini ishda va o'qishda erkin ishlatasiz: sifatdosh, ravishdosh va shart maylini bilasiz.",
    next: "AI matnlarni B2 darajada ishlang va murakkab vaziyatlar (davlat idorasi, ish) bilan mashq qiling.",
  },
};
