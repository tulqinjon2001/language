// Lug'at. Urg'u urg'uli unlidan keyin ' belgisi bilan yoziladi: приве'т → приве́т.
// Har bir yozuv: [ruscha, o'zbekcha, misol (ruscha)?, misol (o'zbekcha)?]

export type Word = {
  id: string;
  ru: string;
  uz: string;
  topic: string;
  ex?: { ru: string; uz: string };
};

export type Topic = {
  id: string;
  title: string;
  emoji: string;
  desc: string;
};

type Entry = [string, string] | [string, string, string, string];

const RAW: (Topic & { words: Entry[] })[] = [
  {
    id: "salomlashish",
    title: "Salomlashish",
    emoji: "👋",
    desc: "Salom, rahmat, kechirasiz",
    words: [
      ["Здра'вствуйте", "Assalomu alaykum (rasmiy)", "Здра'вствуйте! Как дела'?", "Assalomu alaykum! Ishlar qalay?"],
      ["Приве'т", "Salom (do'stona)"],
      ["До'брое у'тро", "Xayrli tong"],
      ["До'брый день", "Xayrli kun"],
      ["До'брый ве'чер", "Xayrli kech"],
      ["До свида'ния", "Xayr, ko'rishguncha"],
      ["Пока'", "Xayr (do'stona)"],
      ["Спаси'бо", "Rahmat", "Спаси'бо большо'е!", "Katta rahmat!"],
      ["Пожа'луйста", "Iltimos / Arzimaydi"],
      ["Извини'те", "Kechirasiz", "Извини'те, где метро'?", "Kechirasiz, metro qayerda?"],
      ["Как дела'?", "Ishlar qalay?"],
      ["Хорошо'", "Yaxshi"],
      ["Норма'льно", "Yomon emas, normal"],
      ["Да", "Ha"],
      ["Нет", "Yo'q"],
    ],
  },
  {
    id: "tanishish",
    title: "Tanishish",
    emoji: "🤝",
    desc: "Ism, yosh, qayerdansiz",
    words: [
      ["Как вас зову'т?", "Ismingiz nima?"],
      ["Меня' зову'т...", "Mening ismim...", "Меня' зову'т Ази'з.", "Mening ismim Aziz."],
      ["О'чень прия'тно", "Tanishganimdan xursandman"],
      ["Отку'да вы?", "Qayerdansiz?"],
      ["Я из Узбекиста'на", "Men O'zbekistondanman"],
      ["Ско'лько вам лет?", "Yoshingiz nechada?"],
      ["Мне два'дцать пять лет", "Men 25 yoshdaman"],
      ["Где вы живёте?", "Qayerda yashaysiz?"],
      ["Я живу' в Ташке'нте", "Men Toshkentda yashayman"],
      ["Кем вы рабо'таете?", "Kim bo'lib ishlaysiz?"],
      ["Я студе'нт", "Men talabaman"],
      ["Вы говори'те по-ру'сски?", "Ruscha gapirasizmi?"],
      ["Я немно'го говорю' по-ру'сски", "Men ozroq ruscha gapiraman"],
      ["Я не понима'ю", "Men tushunmayapman"],
      ["Повтори'те, пожа'луйста", "Iltimos, takrorlang"],
    ],
  },
  {
    id: "oila",
    title: "Oila",
    emoji: "👨‍👩‍👧",
    desc: "Ota-ona, aka-uka, farzandlar",
    words: [
      ["семья'", "oila", "У меня' больша'я семья'.", "Mening katta oilam bor."],
      ["ма'ма", "ona, oyi"],
      ["па'па", "ota, dada"],
      ["брат", "aka / uka"],
      ["сестра'", "opa / singil"],
      ["сын", "o'g'il"],
      ["дочь", "qiz (farzand)"],
      ["муж", "er (turmush o'rtoq)"],
      ["жена'", "xotin, rafiqa"],
      ["де'душка", "bobo"],
      ["ба'бушка", "buvi"],
      ["ребёнок", "bola"],
      ["де'ти", "bolalar"],
      ["роди'тели", "ota-ona"],
      ["У меня' есть брат", "Mening akam (ukam) bor"],
    ],
  },
  {
    id: "raqamlar",
    title: "Raqamlar",
    emoji: "🔢",
    desc: "1 dan 1000 gacha",
    words: [
      ["оди'н", "bir"],
      ["два", "ikki"],
      ["три", "uch"],
      ["четы'ре", "to'rt"],
      ["пять", "besh"],
      ["шесть", "olti"],
      ["семь", "yetti"],
      ["во'семь", "sakkiz"],
      ["де'вять", "to'qqiz"],
      ["де'сять", "o'n"],
      ["два'дцать", "yigirma"],
      ["сто", "yuz"],
      ["ты'сяча", "ming"],
      ["пе'рвый", "birinchi"],
      ["Ско'лько?", "Qancha? Nechta?"],
    ],
  },
  {
    id: "vaqt",
    title: "Vaqt va kunlar",
    emoji: "🕐",
    desc: "Bugun, ertaga, hafta kunlari",
    words: [
      ["сего'дня", "bugun"],
      ["вчера'", "kecha"],
      ["за'втра", "ertaga", "До за'втра!", "Ertagacha!"],
      ["сейча'с", "hozir"],
      ["у'тром", "ertalab"],
      ["ве'чером", "kechqurun"],
      ["неде'ля", "hafta"],
      ["понеде'льник", "dushanba"],
      ["вто'рник", "seshanba"],
      ["среда'", "chorshanba"],
      ["четве'рг", "payshanba"],
      ["пя'тница", "juma"],
      ["суббо'та", "shanba"],
      ["воскресе'нье", "yakshanba"],
      ["Кото'рый час?", "Soat necha?", "Извини'те, кото'рый час?", "Kechirasiz, soat necha?"],
    ],
  },
  {
    id: "ovqat",
    title: "Ovqat",
    emoji: "🍞",
    desc: "Restoranda, dasturxonda",
    words: [
      ["хлеб", "non"],
      ["вода'", "suv"],
      ["чай", "choy", "Чай, пожа'луйста.", "Choy, iltimos."],
      ["ко'фе", "qahva"],
      ["молоко'", "sut"],
      ["мя'со", "go'sht"],
      ["ры'ба", "baliq"],
      ["рис", "guruch"],
      ["я'блоко", "olma"],
      ["суп", "sho'rva"],
      ["сала'т", "salat"],
      ["вку'сно", "mazali"],
      ["Я хочу' есть", "Qornim ochdi"],
      ["Я хочу' пить", "Chanqadim"],
      ["Счёт, пожа'луйста", "Hisobni keltiring, iltimos"],
    ],
  },
  {
    id: "shahar",
    title: "Shahar",
    emoji: "🏙️",
    desc: "Joylar va yo'l so'rash",
    words: [
      ["го'род", "shahar"],
      ["у'лица", "ko'cha"],
      ["дом", "uy"],
      ["магази'н", "do'kon"],
      ["ры'нок", "bozor"],
      ["апте'ка", "dorixona"],
      ["больни'ца", "kasalxona"],
      ["банк", "bank"],
      ["гости'ница", "mehmonxona"],
      ["Где?", "Qayerda?", "Где апте'ка?", "Dorixona qayerda?"],
      ["нале'во", "chapga"],
      ["напра'во", "o'ngga"],
      ["пря'мо", "to'g'riga"],
      ["далеко'", "uzoq"],
      ["бли'зко", "yaqin"],
    ],
  },
  {
    id: "dokon",
    title: "Do'konda",
    emoji: "🛒",
    desc: "Narx, to'lov, xarid",
    words: [
      ["Ско'лько сто'ит?", "Qancha turadi?", "Ско'лько сто'ит э'тот хлеб?", "Bu non qancha turadi?"],
      ["до'рого", "qimmat"],
      ["дёшево", "arzon"],
      ["де'ньги", "pul"],
      ["рубль", "rubl"],
      ["ка'рта", "karta"],
      ["нали'чные", "naqd pul"],
      ["Мо'жно ка'ртой?", "Karta bilan to'lasa bo'ladimi?"],
      ["паке'т", "paket"],
      ["ка'сса", "kassa"],
      ["Да'йте, пожа'луйста...", "...bering, iltimos"],
      ["Я возьму' э'то", "Men buni olaman"],
      ["ски'дка", "chegirma"],
      ["разме'р", "o'lcham"],
      ["Мо'жно посмотре'ть?", "Ko'rsam bo'ladimi?"],
    ],
  },
  {
    id: "transport",
    title: "Transport",
    emoji: "🚌",
    desc: "Avtobus, metro, taksi",
    words: [
      ["авто'бус", "avtobus"],
      ["метро'", "metro"],
      ["такси'", "taksi"],
      ["по'езд", "poyezd"],
      ["самолёт", "samolyot"],
      ["вокза'л", "vokzal"],
      ["аэропо'рт", "aeroport"],
      ["остано'вка", "bekat"],
      ["биле'т", "chipta"],
      ["маши'на", "mashina"],
      ["е'хать", "(transportda) bormoq"],
      ["идти'", "(piyoda) bormoq"],
      ["Как дое'хать до це'нтра?", "Markazga qanday borsa bo'ladi?"],
      ["Останови'те здесь, пожа'луйста", "Shu yerda to'xtating, iltimos"],
      ["Ско'лько е'хать?", "Borishga qancha vaqt ketadi?"],
    ],
  },
  {
    id: "ish",
    title: "Ish",
    emoji: "💼",
    desc: "Ish qidirish, hujjatlar",
    words: [
      ["рабо'та", "ish"],
      ["рабо'тать", "ishlamoq"],
      ["зарпла'та", "maosh"],
      ["нача'льник", "boshliq"],
      ["колле'га", "hamkasb"],
      ["о'фис", "ofis"],
      ["докуме'нты", "hujjatlar"],
      ["па'спорт", "pasport"],
      ["пате'нт", "patent (ishlash uchun ruxsatnoma)"],
      ["догово'р", "shartnoma"],
      ["Я ищу' рабо'ту", "Men ish qidiryapman"],
      ["о'пыт рабо'ты", "ish tajribasi"],
      ["выходно'й", "dam olish kuni"],
      ["Когда' начина'ть?", "Qachon boshlash kerak?"],
      ["Я гото'в рабо'тать", "Men ishlashga tayyorman"],
    ],
  },
  {
    id: "sogliq",
    title: "Sog'liq",
    emoji: "🏥",
    desc: "Shifokorda, favqulodda holat",
    words: [
      ["врач", "shifokor"],
      ["боле'ть", "kasal bo'lmoq"],
      ["У меня' боли'т голова'", "Boshim og'riyapti"],
      ["голова'", "bosh"],
      ["живо'т", "qorin"],
      ["зуб", "tish"],
      ["температу'ра", "harorat (isitma)"],
      ["лека'рство", "dori"],
      ["Мне пло'хо", "Ahvolim yomon"],
      ["Вызови'те ско'рую!", "Tez yordam chaqiring!"],
      ["Помоги'те!", "Yordam bering!"],
      ["просту'да", "shamollash"],
      ["аллерги'я", "allergiya"],
      ["реце'пт", "retsept"],
      ["здоро'вый", "sog'lom"],
    ],
  },
  {
    id: "fellar",
    title: "Asosiy fe'llar",
    emoji: "⚡",
    desc: "Eng ko'p ishlatiladigan fe'llar",
    words: [
      ["быть", "bo'lmoq"],
      ["есть", "yemoq"],
      ["пить", "ichmoq"],
      ["говори'ть", "gapirmoq"],
      ["понима'ть", "tushunmoq"],
      ["знать", "bilmoq", "Я не зна'ю.", "Men bilmayman."],
      ["хоте'ть", "xohlamoq"],
      ["мочь", "qila olmoq"],
      ["жить", "yashamoq"],
      ["де'лать", "qilmoq"],
      ["ви'деть", "ko'rmoq"],
      ["слу'шать", "tinglamoq"],
      ["чита'ть", "o'qimoq"],
      ["писа'ть", "yozmoq"],
      ["люби'ть", "sevmoq, yaxshi ko'rmoq"],
    ],
  },
];

export const TOPICS: Topic[] = RAW.map(({ id, title, emoji, desc }) => ({ id, title, emoji, desc }));

export const WORDS: Word[] = RAW.flatMap((t) =>
  t.words.map(([ru, uz, exRu, exUz], i) => ({
    id: `${t.id}-${i}`,
    ru,
    uz,
    topic: t.id,
    ex: exRu && exUz ? { ru: exRu, uz: exUz } : undefined,
  })),
);

export const WORD_BY_ID: Record<string, Word> = Object.fromEntries(
  WORDS.map((w) => [w.id, w]),
);

/** Foydalanuvchi matnlardan qo'shgan so'zlar uchun maxsus mavzu */
export const MY_TOPIC: Topic = {
  id: "mening",
  title: "Mening so'zlarim",
  emoji: "📌",
  desc: "Matnlardan qo'shilgan so'zlar",
};

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(
  [...TOPICS, MY_TOPIC].map((t) => [t.id, t]),
);

/**
 * Urg'u belgisini ko'rsatish uchun: ' → ◌́.
 * Faqat kirill unlisidan keyingi ' almashtiriladi, shuning uchun o'zbekcha o', g', fe'l kabi
 * apostroflar aralash matnda ham buzilmaydi.
 */
export function withStress(s: string): string {
  return s.replace(/([аеиоуыэюяАЕИОУЫЭЮЯ])'/g, "$1́").replace(/([ёЁ])'/g, "$1"); // ё doim urg'uli: belgi kerak emas
}

/** Ovoz va qidiruv uchun urg'usiz matn */
export function plain(s: string): string {
  return s.replace(/'/g, "");
}

/** Aralash (rus + o'zbek) matndan faqat rus urg'u belgilarini olib tashlaydi */
export function stripStress(s: string): string {
  return s.replace(/([аеёиоуыэюяАЕЁИОУЫЭЮЯ])'/g, "$1");
}
