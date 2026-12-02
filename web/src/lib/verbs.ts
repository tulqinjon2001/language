// Fe'llar: to'liq tuslanish jadvallari.
// Urg'u urg'uli unlidan keyin ' bilan belgilanadi (vocab.ts dagi kabi).

export type Aspect = "ipf" | "pf"; // tugallanmagan (несовершенный) / tugallangan (совершенный)

export type Verb = {
  id: string;
  inf: string;
  uz: string; // ma'nosi (infinitiv)
  stem: string; // o'zbekcha fe'l o'zagi: tuslashni avtomatik yasash uchun
  aspect: Aspect;
  pair?: string; // juft fe'l (boshqa turdagi)
  /** ipf: hozirgi zamon; pf: oddiy kelasi zamon. Tartib: я, ты, он/она/оно, мы, вы, они */
  conj: string[];
  past: [string, string, string, string]; // erkak, ayol, o'rta rod, ko'plik
  imp: [string, string] | null; // ты, вы
  irregular?: boolean;
  noPresent?: boolean; // быть: hozirgi zamonda ishlatilmaydi
  note?: string;
};

type Raw = Omit<Verb, "id"> & { id: string };

/** -ать / -ять turidagi muntazam 1-tuslanish fe'llari (чита'ть → чита'ю, чита'ешь …) */
function aj(id: string, stem: string, uz: string, uzStem: string, aspect: Aspect, pair?: string): Raw {
  return {
    id,
    inf: `${stem}ть`,
    uz,
    stem: uzStem,
    aspect,
    pair,
    conj: [`${stem}ю`, `${stem}ешь`, `${stem}ет`, `${stem}ем`, `${stem}ете`, `${stem}ют`],
    past: [`${stem}л`, `${stem}ла`, `${stem}ло`, `${stem}ли`],
    imp: [`${stem}й`, `${stem}йте`],
  };
}

const RAW: Raw[] = [
  // ---- Eng muhim fe'llar ----
  { id: "byt", inf: "быть", uz: "bo'lmoq", stem: "bo'l", aspect: "ipf", noPresent: true, irregular: true,
    conj: ["бу'ду", "бу'дешь", "бу'дет", "бу'дем", "бу'дете", "бу'дут"], past: ["был", "была'", "бы'ло", "бы'ли"], imp: ["будь", "бу'дьте"],
    note: "Hozirgi zamonda odatda tushib qoladi: «Я студе'нт» (Men talabaman). Kelasi zamon shakllari (бу'ду…) boshqa fe'llarning kelasi zamonini yasashda ham ishlatiladi." },
  { id: "govorit", inf: "говори'ть", uz: "gapirmoq", stem: "gapir", aspect: "ipf", pair: "сказа'ть",
    conj: ["говорю'", "говори'шь", "говори'т", "говори'м", "говори'те", "говоря'т"], past: ["говори'л", "говори'ла", "говори'ло", "говори'ли"], imp: ["говори'", "говори'те"] },
  { id: "skazat", inf: "сказа'ть", uz: "aytmoq", stem: "ayt", aspect: "pf", pair: "говори'ть",
    conj: ["скажу'", "ска'жешь", "ска'жет", "ска'жем", "ска'жете", "ска'жут"], past: ["сказа'л", "сказа'ла", "сказа'ло", "сказа'ли"], imp: ["скажи'", "скажи'те"],
    note: "з → ж almashinuvi: сказа'ть → скажу'." },
  aj("chitat", "чита'", "o'qimoq", "o'qi", "ipf", "прочита'ть"),
  { id: "pisat", inf: "писа'ть", uz: "yozmoq", stem: "yoz", aspect: "ipf", pair: "написа'ть",
    conj: ["пишу'", "пи'шешь", "пи'шет", "пи'шем", "пи'шете", "пи'шут"], past: ["писа'л", "писа'ла", "писа'ло", "писа'ли"], imp: ["пиши'", "пиши'те"],
    note: "с → ш almashinuvi: писа'ть → пишу'." },
  { id: "znat", inf: "знать", uz: "bilmoq", stem: "bil", aspect: "ipf",
    conj: ["зна'ю", "зна'ешь", "зна'ет", "зна'ем", "зна'ете", "зна'ют"], past: ["знал", "зна'ла", "зна'ло", "зна'ли"], imp: ["знай", "зна'йте"] },
  aj("ponimat", "понима'", "tushunmoq", "tushun", "ipf", "поня'ть"),
  { id: "ponyat", inf: "поня'ть", uz: "tushunib olmoq", stem: "tushun", aspect: "pf", pair: "понима'ть", irregular: true,
    conj: ["пойму'", "поймёшь", "поймёт", "поймём", "поймёте", "пойму'т"], past: ["по'нял", "поняла'", "по'няло", "по'няли"], imp: ["пойми'", "пойми'те"] },
  aj("rabotat", "рабо'та", "ishlamoq", "ishla", "ipf"),
  { id: "zhit", inf: "жить", uz: "yashamoq", stem: "yasha", aspect: "ipf",
    conj: ["живу'", "живёшь", "живёт", "живём", "живёте", "живу'т"], past: ["жил", "жила'", "жи'ло", "жи'ли"], imp: ["живи'", "живи'те"],
    note: "Hozirgi zamonda «в» qo'shiladi: жить → живу'." },
  { id: "lyubit", inf: "люби'ть", uz: "sevmoq, yaxshi ko'rmoq", stem: "sev", aspect: "ipf",
    conj: ["люблю'", "лю'бишь", "лю'бит", "лю'бим", "лю'бите", "лю'бят"], past: ["люби'л", "люби'ла", "люби'ло", "люби'ли"], imp: ["люби'", "люби'те"],
    note: "«я» shaklida «л» qo'shiladi: люблю'." },
  { id: "khotet", inf: "хоте'ть", uz: "xohlamoq", stem: "xohla", aspect: "ipf", irregular: true,
    conj: ["хочу'", "хо'чешь", "хо'чет", "хоти'м", "хоти'те", "хотя'т"], past: ["хоте'л", "хоте'ла", "хоте'ло", "хоте'ли"], imp: null,
    note: "Aralash tuslanish: birlikda 1-tuslanish (хо'чешь), ko'plikda 2-tuslanish (хоти'м)." },
  { id: "moch", inf: "мочь", uz: "qila olmoq", stem: "qila ol", aspect: "ipf", irregular: true,
    conj: ["могу'", "мо'жешь", "мо'жет", "мо'жем", "мо'жете", "мо'гут"], past: ["мог", "могла'", "могло'", "могли'"], imp: null,
    note: "г ↔ ж almashinuvi: могу', мо'жешь … мо'гут." },
  { id: "est", inf: "есть", uz: "yemoq", stem: "ye", aspect: "ipf", pair: "съесть", irregular: true,
    conj: ["ем", "ешь", "ест", "еди'м", "еди'те", "едя'т"], past: ["ел", "е'ла", "е'ло", "е'ли"], imp: ["ешь", "е'шьте"] },
  { id: "pit", inf: "пить", uz: "ichmoq", stem: "ich", aspect: "ipf", pair: "вы'пить",
    conj: ["пью", "пьёшь", "пьёт", "пьём", "пьёте", "пьют"], past: ["пил", "пила'", "пи'ло", "пи'ли"], imp: ["пей", "пе'йте"] },
  { id: "idti", inf: "идти'", uz: "(piyoda) bormoq", stem: "bor", aspect: "ipf", pair: "пойти'", irregular: true,
    conj: ["иду'", "идёшь", "идёт", "идём", "идёте", "иду'т"], past: ["шёл", "шла", "шло", "шли"], imp: ["иди'", "иди'те"],
    note: "Hozir, bir yo'nalishda borish. O'tgan zamoni butunlay boshqacha: шёл, шла." },
  { id: "poyti", inf: "пойти'", uz: "borib kelmoq, yo'lga chiqmoq", stem: "bor", aspect: "pf", pair: "идти'", irregular: true,
    conj: ["пойду'", "пойдёшь", "пойдёт", "пойдём", "пойдёте", "пойду'т"], past: ["пошёл", "пошла'", "пошло'", "пошли'"], imp: ["пойди'", "пойди'те"] },
  { id: "ekhat", inf: "е'хать", uz: "(ulovda) bormoq", stem: "(ulovda) bor", aspect: "ipf", pair: "пое'хать", irregular: true,
    conj: ["е'ду", "е'дешь", "е'дет", "е'дем", "е'дете", "е'дут"], past: ["е'хал", "е'хала", "е'хало", "е'хали"], imp: ["поезжа'й", "поезжа'йте"],
    note: "Hozirgi zamon o'zagi: ед-. Buyruq maylida поезжа'й ishlatiladi." },
  { id: "khodit", inf: "ходи'ть", uz: "qatnamoq, yurmoq", stem: "qatna", aspect: "ipf",
    conj: ["хожу'", "хо'дишь", "хо'дит", "хо'дим", "хо'дите", "хо'дят"], past: ["ходи'л", "ходи'ла", "ходи'ло", "ходи'ли"], imp: ["ходи'", "ходи'те"],
    note: "Muntazam borib-kelish: «Я хожу' в шко'лу». д → ж: хожу'." },
  { id: "videt", inf: "ви'деть", uz: "ko'rmoq", stem: "ko'r", aspect: "ipf", pair: "уви'деть",
    conj: ["ви'жу", "ви'дишь", "ви'дит", "ви'дим", "ви'дите", "ви'дят"], past: ["ви'дел", "ви'дела", "ви'дело", "ви'дели"], imp: null,
    note: "д → ж: ви'жу." },
  { id: "smotret", inf: "смотре'ть", uz: "qaramoq, tomosha qilmoq", stem: "qara", aspect: "ipf", pair: "посмотре'ть",
    conj: ["смотрю'", "смо'тришь", "смо'трит", "смо'трим", "смо'трите", "смо'трят"], past: ["смотре'л", "смотре'ла", "смотре'ло", "смотре'ли"], imp: ["смотри'", "смотри'те"] },
  aj("slushat", "слу'ша", "tinglamoq", "tingla", "ipf", "послу'шать"),
  aj("delat", "де'ла", "qilmoq", "qil", "ipf", "сде'лать"),
  aj("sdelat", "сде'ла", "qilib qo'ymoq, bajarmoq", "qil", "pf", "де'лать"),
  { id: "spat", inf: "спать", uz: "uxlamoq", stem: "uxla", aspect: "ipf",
    conj: ["сплю", "спишь", "спит", "спим", "спи'те", "спят"], past: ["спал", "спала'", "спа'ло", "спа'ли"], imp: ["спи", "спи'те"] },
  { id: "sidet", inf: "сиде'ть", uz: "o'tirmoq", stem: "o'tir", aspect: "ipf",
    conj: ["сижу'", "сиди'шь", "сиди'т", "сиди'м", "сиди'те", "сидя'т"], past: ["сиде'л", "сиде'ла", "сиде'ло", "сиде'ли"], imp: ["сиди'", "сиди'те"] },
  { id: "stoyat", inf: "стоя'ть", uz: "turmoq", stem: "tur", aspect: "ipf",
    conj: ["стою'", "стои'шь", "стои'т", "стои'м", "стои'те", "стоя'т"], past: ["стоя'л", "стоя'ла", "стоя'ло", "стоя'ли"], imp: ["стой", "сто'йте"] },
  { id: "davat", inf: "дава'ть", uz: "bermoq", stem: "ber", aspect: "ipf", pair: "дать",
    conj: ["даю'", "даёшь", "даёт", "даём", "даёте", "даю'т"], past: ["дава'л", "дава'ла", "дава'ло", "дава'ли"], imp: ["дава'й", "дава'йте"],
    note: "Hozirgi zamonda «ва» tushib qoladi: дава'ть → даю'." },
  { id: "dat", inf: "дать", uz: "berib qo'ymoq", stem: "ber", aspect: "pf", pair: "дава'ть", irregular: true,
    conj: ["дам", "дашь", "даст", "дади'м", "дади'те", "даду'т"], past: ["дал", "дала'", "да'ло", "да'ли"], imp: ["дай", "да'йте"] },
  { id: "brat", inf: "брать", uz: "olmoq", stem: "ol", aspect: "ipf", pair: "взять",
    conj: ["беру'", "берёшь", "берёт", "берём", "берёте", "беру'т"], past: ["брал", "брала'", "бра'ло", "бра'ли"], imp: ["бери'", "бери'те"] },
  { id: "vzyat", inf: "взять", uz: "olib qo'ymoq", stem: "ol", aspect: "pf", pair: "брать", irregular: true,
    conj: ["возьму'", "возьмёшь", "возьмёт", "возьмём", "возьмёте", "возьму'т"], past: ["взял", "взяла'", "взя'ло", "взя'ли"], imp: ["возьми'", "возьми'те"] },
  aj("pokupat", "покупа'", "sotib olmoq", "sotib ol", "ipf", "купи'ть"),
  { id: "kupit", inf: "купи'ть", uz: "sotib olib qo'ymoq", stem: "sotib ol", aspect: "pf", pair: "покупа'ть",
    conj: ["куплю'", "ку'пишь", "ку'пит", "ку'пим", "ку'пите", "ку'пят"], past: ["купи'л", "купи'ла", "купи'ло", "купи'ли"], imp: ["купи'", "купи'те"],
    note: "«я» shaklida «л» qo'shiladi: куплю'." },
  { id: "uchit", inf: "учи'ть", uz: "o'rganmoq, yodlamoq", stem: "o'rgan", aspect: "ipf", pair: "вы'учить",
    conj: ["учу'", "у'чишь", "у'чит", "у'чим", "у'чите", "у'чат"], past: ["учи'л", "учи'ла", "учи'ло", "учи'ли"], imp: ["учи'", "учи'те"],
    note: "ч dan keyin «а» yoziladi: у'чат (учят emas)." },
  { id: "uchitsya", inf: "учи'ться", uz: "o'qimoq (ta'lim olmoq)", stem: "o'qi", aspect: "ipf",
    conj: ["учу'сь", "у'чишься", "у'чится", "у'чимся", "у'читесь", "у'чатся"], past: ["учи'лся", "учи'лась", "учи'лось", "учи'лись"], imp: ["учи'сь", "учи'тесь"],
    note: "-ся qaytim qo'shimchasi: unlidan keyin -сь, undoshdan keyin -ся." },
  { id: "zvonit", inf: "звони'ть", uz: "qo'ng'iroq qilmoq", stem: "qo'ng'iroq qil", aspect: "ipf", pair: "позвони'ть",
    conj: ["звоню'", "звони'шь", "звони'т", "звони'м", "звони'те", "звоня'т"], past: ["звони'л", "звони'ла", "звони'ло", "звони'ли"], imp: ["звони'", "звони'те"] },
  { id: "zhdat", inf: "ждать", uz: "kutmoq", stem: "kut", aspect: "ipf", pair: "подожда'ть",
    conj: ["жду", "ждёшь", "ждёт", "ждём", "ждёте", "ждут"], past: ["ждал", "ждала'", "жда'ло", "жда'ли"], imp: ["жди", "жди'те"] },
  aj("pomogat", "помога'", "yordam bermoq", "yordam ber", "ipf", "помо'чь"),
  aj("otkryvat", "открыва'", "ochmoq", "och", "ipf", "откры'ть"),
  { id: "otkryt", inf: "откры'ть", uz: "ochib qo'ymoq", stem: "och", aspect: "pf", pair: "открыва'ть",
    conj: ["откро'ю", "откро'ешь", "откро'ет", "откро'ем", "откро'ете", "откро'ют"], past: ["откры'л", "откры'ла", "откры'ло", "откры'ли"], imp: ["откро'й", "откро'йте"] },
  aj("nachinat", "начина'", "boshlamoq", "boshla", "ipf", "нача'ть"),
  { id: "nachat", inf: "нача'ть", uz: "boshlab yubormoq", stem: "boshla", aspect: "pf", pair: "начина'ть", irregular: true,
    conj: ["начну'", "начнёшь", "начнёт", "начнём", "начнёте", "начну'т"], past: ["на'чал", "начала'", "на'чало", "на'чали"], imp: ["начни'", "начни'те"] },
  aj("dumat", "ду'ма", "o'ylamoq", "o'yla", "ipf", "поду'мать"),
  aj("sprashivat", "спра'шива", "so'ramoq", "so'ra", "ipf", "спроси'ть"),
  { id: "gotovit", inf: "гото'вить", uz: "tayyorlamoq (ovqat pishirmoq)", stem: "tayyorla", aspect: "ipf", pair: "пригото'вить",
    conj: ["гото'влю", "гото'вишь", "гото'вит", "гото'вим", "гото'вите", "гото'вят"], past: ["гото'вил", "гото'вила", "гото'вило", "гото'вили"], imp: ["гото'вь", "гото'вьте"],
    note: "«я» shaklida «л» qo'shiladi: гото'влю." },
  aj("igrat", "игра'", "o'ynamoq", "o'yna", "ipf"),
  aj("otdykhat", "отдыха'", "dam olmoq", "dam ol", "ipf", "отдохну'ть"),
  { id: "zabyt", inf: "забы'ть", uz: "unutmoq", stem: "unut", aspect: "pf", pair: "забыва'ть",
    conj: ["забу'ду", "забу'дешь", "забу'дет", "забу'дем", "забу'дете", "забу'дут"], past: ["забы'л", "забы'ла", "забы'ло", "забы'ли"], imp: ["забу'дь", "забу'дьте"] },
  { id: "pomnit", inf: "по'мнить", uz: "eslamoq, yodda tutmoq", stem: "esla", aspect: "ipf",
    conj: ["по'мню", "по'мнишь", "по'мнит", "по'мним", "по'мните", "по'мнят"], past: ["по'мнил", "по'мнила", "по'мнило", "по'мнили"], imp: ["по'мни", "по'мните"] },
];

export const VERBS: Verb[] = RAW;
export const VERB_BY_ID: Record<string, Verb> = Object.fromEntries(VERBS.map((v) => [v.id, v]));

// ---------- Shaxslar, zamonlar ----------

export const PERSONS = [
  { ru: "я", uz: "men" },
  { ru: "ты", uz: "sen" },
  { ru: "он / она' / оно'", uz: "u" },
  { ru: "мы", uz: "biz" },
  { ru: "вы", uz: "siz" },
  { ru: "они'", uz: "ular" },
] as const;

export const GENDERS = [
  { key: "m", ru: "он", label: "erkak", uz: "u (erkak)" },
  { key: "f", ru: "она'", label: "ayol", uz: "u (ayol)" },
  { key: "n", ru: "оно'", label: "o'rta rod", uz: "u (narsa)" },
  { key: "pl", ru: "они'", label: "ko'plik", uz: "ular" },
] as const;

export type Tense = "present" | "past" | "future";
export const TENSES: { id: Tense; label: string }[] = [
  { id: "present", label: "Hozirgi" },
  { id: "past", label: "O'tgan" },
  { id: "future", label: "Kelasi" },
];

export type Group = "1" | "2" | "irr";

export function group(v: Verb): Group {
  if (v.irregular) return "irr";
  const ty = v.conj[1].replace(/'/g, "");
  return /ишь(ся)?$/.test(ty) ? "2" : "1";
}

export const GROUP_LABEL: Record<Group, string> = { "1": "1-tuslanish", "2": "2-tuslanish", irr: "Noto'g'ri" };
export const ASPECT_LABEL: Record<Aspect, string> = { ipf: "Tugallanmagan", pf: "Tugallangan" };

/** Hozirgi zamon shakllari (tugallangan fe'llarda yo'q) */
export function present(v: Verb): string[] | null {
  if (v.aspect === "pf" || v.noPresent) return null;
  return v.conj;
}

/** Kelasi zamon: tugallanmaganda «бу'ду + infinitiv», tugallanganda oddiy shakl */
export function future(v: Verb): string[] {
  if (v.aspect === "pf" || v.id === "byt") return v.conj;
  const BUDU = ["бу'ду", "бу'дешь", "бу'дет", "бу'дем", "бу'дете", "бу'дут"];
  return BUDU.map((b) => `${b} ${v.inf}`);
}

// ---------- O'zbekcha tarjima (avtomatik) ----------

const UZ_VOWELS = "aeiouAEIOU";
const endsWithVowel = (s: string) => UZ_VOWELS.includes(s.trim().slice(-1));

const PRES_SUFFIX = ["man", "san", "di", "miz", "siz", "dilar"];
const PAST_SUFFIX = ["dim", "ding", "di", "dik", "dingiz", "dilar"];

/** "gapir" → "gapiraman", "o'qi" → "o'qiyman" */
export function uzPresent(stem: string, person: number): string {
  return stem + (endsWithVowel(stem) ? "y" : "a") + PRES_SUFFIX[person];
}

export function uzPast(stem: string, person: number): string {
  return stem + PAST_SUFFIX[person];
}

/** Rus shakli uchun o'zbekcha: "men gapiraman" */
export function uzPhrase(v: Verb, tense: Tense, person: number): string {
  const pron = PERSONS[person].uz;
  if (tense === "past") return `${pron} ${uzPast(v.stem, person)}`;
  return `${pron} ${uzPresent(v.stem, person)}`;
}

/** O'tgan zamonda rod indeksidan shaxs indeksiga (o'zbekcha tarjima uchun) */
export const GENDER_TO_PERSON = [2, 2, 2, 5];
