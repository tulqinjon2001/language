# Rus tilini o'rganish platformasi: Roadmap (2-versiya)

**Maqsad:** o'zbek tilida so'zlashuvchilar uchun rus tilini noldan **B2** darajasigacha o'rgatadigan platforma. Asosiy urg'u jonli nutqqa beriladi. Kurs maqsadli yo'nalishlarga bo'linadi va imtihonga tayyorlovni ham o'z ichiga oladi.

**Platforma:** veb sayt (asosiy) + Telegram bot (kunlik takrorlash, eslatmalar, AI suhbat). Ikkalasi bitta akkaunt va bitta ma'lumotlar bazasidan foydalanadi.

---

## 1-qism. O'quv dasturi

### Darajalar (A1 → B2)

Kirill alifbosi o'rgatilmaydi: foydalanuvchi uni biladi deb hisoblanadi. So'zlarda urg'u belgisi (á) ko'rsatiladi.

| Daraja | Mavzular | Grammatika | Natija |
|---|---|---|---|
| **A1** | Tanishish, oila, raqamlar, vaqt, ovqat, shahar | Rod, ko'plik, olmoshlar, hozirgi zamon, Предложный падеж | O'zi haqida gapira oladi |
| **A2** | Do'kon, transport, sog'liq, ish qidirish, hujjatlar | O'tgan/kelasi zamon, Винительный, Родительный, Дательный, идти/ходить | Kundalik vaziyatlarda gaplashadi |
| **B1** | Ish, ta'lim, yangiliklar, fikr bildirish | 6 kelishik to'liq, fe'l turlari (СВ/НСВ), shart mayli, murakkab gaplar | Erkin suhbat, oddiy filmlarni tushunadi |
| **B2** | Ijtimoiy mavzular, rasmiy yozishmalar, munozara | Sifatdosh/ravishdosh, ish va rasmiy uslub, so'z yasalishi | Ishda va o'qishda rus tilidan erkin foydalanadi |

### Nutqqa urg'u
Har bir dars **gapirishdan** boshlanadi, grammatika esa faqat kerak bo'lgan joyda beriladi.

| Qism | Ulush |
|---|---|
| Tinglash va gapirish (dialog, takrorlash, AI suhbat) | ~50% |
| So'zlar va iboralar | ~25% |
| Grammatika (qisqa, o'zbekcha) | ~15% |
| O'qish va yozish | ~10% |

**Dars tuzilishi** (~15 daqiqa): vaziyatli dialog → iboralarni takrorlab aytish → yangi so'zlar → qisqa grammatika → mashqlar → AI bilan mini-suhbat → so'zlar kartochkalarga qo'shiladi.

### Maqsadli yo'nalishlar (A2 dan boshlab tanlanadi)

| Yo'nalish | Kimlar uchun | Asosiy mavzular |
|---|---|---|
| 💼 **Ish** | Rossiyada yoki rus tilli kompaniyada ishlovchilar | Suhbatdan o'tish, ish joyi, hamkasblar bilan muloqot, hujjatlar |
| 🧳 **Migratsiya** | Rossiyaga ishga boruvchilar | Patent, ro'yxatdan o'tish, politsiya, shifoxona, ijara, bank |
| 🎓 **O'qish** | Rossiya OTMlariga kiruvchilar | Ma'ruza tinglash, konspekt, akademik yozish, imtihon |
| ✈️ **Sayohat** | Turistlar | Aeroport, mehmonxona, restoran, yo'l so'rash |

### Imtihonga tayyorlov

| Imtihon | Daraja | Platformada |
|---|---|---|
| Migrantlar uchun kompleks imtihon (til + tarix + qonunchilik asoslari) | ~A2 | To'liq namunaviy test, vaqt bilan |
| ТЭУ / ТБУ | A1 / A2 | Bo'limlar bo'yicha mashqlar |
| ТРКИ-1 | B1 | 5 bo'lim: leksika-grammatika, o'qish, tinglash, yozish, gapirish |
| ТРКИ-2 | B2 | Xuddi shu, yuqori daraja |

---

## 2-qism. Qurish bosqichlari (yangi tartib)

### Bosqich 0. Asos: onlayn va akkaunt bilan
- Next.js + TypeScript + Tailwind, mobilga mos dizayn
- Ro'yxatdan o'tish / kirish (Telegram orqali kirish ham)
- Postgres ma'lumotlar bazasi: foydalanuvchi, progress, so'zlar
- Birinchi kundan Vercel'ga joylash
- ✅ Natija: bo'sh, lekin onlayn ishlaydigan platforma, akkaunt bilan

### Bosqich 1. MVP: Lug'at kartochkalari + Motivatsiya
- **Kartochkalar (SRS):** eng kerakli 500 so'z va ibora, oraliqli takrorlash (SM-2)
- **Motivatsiya:** XP, kunlik maqsad, streak, birinchi yutuqlar
- ✅ Natija: har kuni foydalansa bo'ladigan birinchi versiya

### Bosqich 2. Telegram bot
- Akkauntni bog'lash (veb ↔ bot)
- Kunlik kartochkalar to'g'ridan-to'g'ri botda
- Eslatmalar: "Streak yo'qolmasin!", kunlik maqsad
- Mini-test: kuniga 5 ta savol
- ✅ Natija: sayt ochmasdan ham har kuni mashq qilish mumkin

### Bosqich 3. AI murabbiy (Gemini)
- ✅ Matnlarni AI yaratadi: o'quvchining zaif so'zlari, oldingi xatolari va bilgan so'zlari asosida (vaziyat, mavzu, daraja tanlanadi)
- ✅ Foydalanuvchi tarjima qiladi, AI tekshiradi va xatolarni o'zbekcha tushuntiradi; xatolar keyingi matnlarda qayta mashq qildiriladi
- ✅ Bilinmagan so'zlar avtomatik "Mening so'zlarim" ga va kartochkalarga qo'shiladi
- Vaziyatli ruscha suhbat (do'konda, ish suhbatida...) veb va botda
- Xatolarni o'zbekcha tushuntirish va to'g'ri variantni ko'rsatish
- Ovozli xabar: gapirish → matnga aylantirish → baholash
- ✅ Natija: birinchi oydanoq jonli suhbat amaliyoti

### Bosqich 3.5. Fe'llar ✅
- 49 ta asosiy fe'l: hozirgi, o'tgan, kelasi zamon va buyruq mayli jadvallari, o'zbekcha tarjimasi bilan
- O'tgan zamonda rod (erkak / ayol / o'rta rod / ko'plik) bo'yicha alohida mashqlar
- Qoidalar: 1- va 2-tuslanish, o'tgan zamon, kelasi zamon, fe'l turlari (НСВ / СВ)
- Mashq: yozish, tanlash, rodga moslash, shaxsni topish; ekrandagi kirill klaviaturasi
- Xatolar AI matnlar profiliga qo'shiladi

### Bosqich 3.6. Kelishiklar ✅
- 30 ta ot: 6 kelishik × birlik/ko'plik, jonli va jonsiz otlar
- 17 ta sifat: barcha turlar (qattiq, yumshoq, к/г/х, ж/ш/ч/щ, urg'uli -ой) avtomatik tuslanadi
- Qoidalar: har bir kelishik so'roqlari, o'zbekcha mosligi, qo'llanishi, qo'shimchalar jadvali
- Mashq: jumla ichida shakl yozish / tanlash / kelishikni aniqlash; о/об, с/со avtomatik
- "Grammatika" bo'limi: Fe'llar va Kelishiklar bir joyda

### Bosqich 4. A1 darslari (nutq asosida) ✅
- 12 ta dars: salomlashish → tanishuv → rod → oila → yosh → qayerda → 1- va 2-tuslanish → kafe → do'kon → vaqt → o'tgan zamon
- Har bir dars: dialog → gapirish (nutqni tanish) → so'zlar → grammatika → 12 ta mashq (moslashtirish, tinglash, test, gap tuzish, yozish) → AI bilan rolli suhbat
- Darslar ketma-ket ochiladi; so'zlar kartochkalarga qo'shiladi; yutuqlar: «Birinchi dars», «A1 kursi»
- ✅ Darajani aniqlash testi: A1→B2 moslashuvchan (24 savol, grammatika/lug'at/tinglash); natija darslarni ochadi va AI matnlar darajasini belgilaydi

### Bosqich 5. A2 + yo'nalishlar
- A2 darslari (20 ta)
- 4 ta yo'nalish: Ish, Migratsiya, O'qish, Sayohat
- Migrantlar imtihoniga namunaviy testlar
- ✅ Natija: foydalanuvchi o'z maqsadiga qarab o'qiydi

### Bosqich 6. B1 + ТРКИ-1
- B1 darslari (25 ta), tinglash uchun audio/video materiallar
- Talaffuzni tekshirish
- ТРКИ-1 formatida to'liq sinov imtihoni
- ✅ Natija: ТРКИ-1 ga tayyor

### Bosqich 7. B2 + ТРКИ-2
- B2 darslari (25 ta): rasmiy uslub, munozara, insho
- AI bilan insho va xatni tekshirish
- ТРКИ-2 sinov imtihoni
- ✅ Natija: kurs to'liq, B2 gacha

---

## Umumiy ko'rinish

| # | Bosqich | Hajm | Holat |
|---|---|---|---|
| 0 | Asos: akkaunt + DB + deploy | o'rta | ⏳ |
| 1 | MVP: kartochkalar + XP/streak | o'rta | ✅ (180 so'z, progress hozircha brauzerda) |
| 2 | Telegram bot | o'rta | ⏳ |
| 3 | AI murabbiy (Gemini) | o'rta | 🚧 matnlar tayyor |
| 4 | A1 darslari | katta | ✅ |
| 5 | A2 + yo'nalishlar + migrant testi | katta | ⏳ |
| 6 | B1 + ТРКИ-1 | katta | ⏳ |
| 7 | B2 + ТРКИ-2 | katta | ⏳ |

**Asosiy o'zgarishlar (1-versiyaga nisbatan):** akkaunt va deploy, kartochkalar, motivatsiya va AI murabbiy oldinga surildi. Telegram bot qo'shildi. B2, yo'nalishlar va imtihon tayyorlovi asosiy rejaga kiritildi. Darslar endi nutq asosida tuzilgan.
