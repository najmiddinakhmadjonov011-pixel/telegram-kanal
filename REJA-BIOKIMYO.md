# @biokimyoatm — biologiya + kimyo kanali: reja va qoidalar

Umumiy kanal: maktab o'quvchilari, abituriyentlar (DTM kimyo-biologiya bloki), milliy sertifikat
(biologiya va kimyo), tibbiyotga kiruvchilar. Kimyo qismi @kimyo_noldann dan olinadi, biologiya va
yechimli sertifikat savollari shu kanal uchun alohida tayyorlanadi.

## ✅ TASDIQLASH (REJA.md dagi bilan bir xil) — HECH BIR POST NAJMIDDIN TASDIQLAMAGUNCHA CHIQMAYDI (doimiy qoida, 2026-12-16)

Najmiddin: "Men tasdiqlamagan xabar chiqmaydi." @kimyo_noldann va @biokimyoatm ga ketadigan HAR BIR post
(yangilik, dars, quiz, test, PDF, rasm, so'rovnoma, tahrir, haftalik e'lon — hammasi) avval botda
Najmiddinga shaxsiy xabar bo'lib boradi, u "✅ Tasdiqlash" ni bosgandan keyingina kanalga chiqadi.

- Qanday ishlaydi (`scripts/korik.py`, `scripts/yubor.py`): soatlik jadval ishi har bir postni vaqtidan ~24 soat
  oldin kun bo'yicha guruhlab ko'rsatadi: `SANA-kimyo` (@kimyo_noldann va ikkala kanalga ketadiganlar),
  `SANA-bio` (faqat @biokimyoatm), `SANA-nazariya` (`tasdiq_id` bilan berilgan guruhlar). Har bir post oldidan
  vaqt va kanal yoziladi, guruh oxirida "✅ Tasdiqlash" / "❌ Chiqarmaslik" tugmalari.
  Odatda har kuni ertalab ertangi kunning postlari keladi.
- `yubor.py` FAQAT `"tasdiq": "ha"` bo'lgan postni yuboradi (`--hammasi-hozir` bilan ham). Tasdiq kechiksa post kutadi
  va tasdiqdan keyingi soatlik ishda chiqadi. "❌" bosilsa — chiqmaydi (yuborilgan/ ga `"tasdiq": "rad"` bilan o'tadi).
  Vaqti 12 soatdan ko'p o'tib ketgan, ko'rsatilmagan post ko'rsatilmaydi ham, chiqmaydi ham.
- ❗ (Najmiddin, 2026-12-17) Yangi yoki ko'chirilgan postlarda `tasdiq` maydoni BO'LMAYDI. Hech qachon o'zing
  `"tasdiq": "ha"` (yoki "kutilmoqda") yozma. Postni ko'chirganda `tasdiq`, `tasdiq_id`, `_korik` ni olib tashla.
- Har bir ko'rik guruhi id si oxiriga ko'rik vaqti (`-DDHHMM`) qo'shiladi — eski tugma yangi postni tasdiqlamaydi.
- Tugmalarni `bot/poll.mjs` o'qiydi va qarorni navbat/ fayllariga yozib push qiladi (fayllar hali push qilinmagan
  bo'lsa, qaror saqlanib, 2 daqiqada qayta uriniladi).
- Yakshanba 19:00 dagi "Haftaning eng faol o'quvchilari" e'loni (bot) ham avval Najmiddinga keladi,
  "✅ Kanalga tashlash" bosilsagina chiqadi.
- `xabarlar/*.md` push qilinganda darhol yuborish o'chirildi — kanal postlari faqat navbat/ orqali.

## Kunlik jadval (Toshkent vaqti) — 2026-12-17 dan, KUNIGA KO'PI BILAN 3 TA POST

Najmiddin (2026-12-17): kanal faqat biologiya va sertifikat savollari uchun; kuniga 3 tadan ortiq post yo'q, orasida
kamida 2 soat. Kimyodan faqat yakshanba 08:00 haftalik test e'loni va 19:00 reyting forward qilinadi. 08:00 dagi
yangilik/so'rovnoma/taklif — haftasiga 2 ta (seshanba, payshanba), o'sha kuni 16:00 bo'sh qoladi.

| Kun | 08:00 | 10:30 | 16:00 | 20:00 |
|-----|-------|-------|-------|-------|
| Dushanba | — | 📘 Mini-dars (yangi hafta mavzusi bilan) | 🔑 Yakshanbadagi biologiya testlari javoblari | 🏆 Sertifikat savollari yechimi |
| Seshanba | 🧬 Biologiya yangiligi | 📘 Mini-dars | — | 🏆 Sertifikat savollari yechimi |
| Chorshanba | — | 📘 Mini-dars | 🧬 Biologiya masala/kun misoli (2 ta bank savoli yoki rasmli) | 🏆 Sertifikat savollari yechimi |
| Payshanba | 📊 So'rovnoma yoki 🤝 taklif | 📘 Mini-dars | — | 🏆 Sertifikat savollari yechimi |
| Juma | — | 📘 Mini-dars | 🧬 Biologiya masala/kun misoli | 🏆 Sertifikat savollari yechimi |
| Shanba | — | 📘 Mini-dars | 🧬 Biologiya masala/kun misoli | 🏆 Sertifikat savollari yechimi |
| Yakshanba | 📣 Kimyo test e'loni (forward) | 🧬 Biologiya haftalik testi PDF | 📋 Hafta yakuni (sertifikat testi bo'lmasa) | 🧬 Biologiya milliy sertifikat savollari PDF (19:00 — reyting forward) |

- 10:30 (`SANAT1030-bio-dars.json`) — "qanday ishlash kerak" mini-darsi, biologiya va kimyo navbatma-navbat.
- 16:00 (`SANAT1600-bio-yechim-biologiya.json` yoki `SANAT1600-bio-kun-misoli.json`) — bankdan biologiya savollari yechimi bilan.
- 20:00 — 🏆 sertifikat savollari: kunlar navbatma-navbat `SANAT2000-bio-yechim.json` (1 biologiya + 1 kimyo) va
  `SANAT2000-bio-yechim-kimyo.json` (2 ta kimyo, milliy sertifikat B–A).
- Yakshanba: bitta kunda 3 tadan ortiq post bo'lmasin — biologiya sertifikat savollari bo'lsa (20:00, 1–43 bitta PDF da),
  hafta yakuni dushanba 10:30 dagi mini-darsga qo'shiladi; javoblar (ikkala test) dushanba 16:00 va 20:00 da.
- Kimyo yangiligi, kimyo kun misoli, qo'llanma, kimyo haftalik test PDF va javoblari bu kanalga KETMAYDI.
- Bio postida kimyo kanalini eslatish kerak bo'lsa `t.me/kimyo_noldann` deb yoz (`@kimyo_noldann` avtomatik `@biokimyoatm` ga almashadi).

## Biologiya mavzulari ketma-ketligi (botanikadan boshlab)

1. O'simlik hujayrasi va to'qimalari (10–13 dekabr) ✅
2. Ildiz va poya: tuzilishi, shakl o'zgarishlari
3. Barg va fotosintez, o'simliklarning nafas olishi
4. Gul, to'pgul, changlanish, urug'lanish; meva va urug'
5. Suvo'tlar, moxlar, qirqquloqsimonlar
6. Ochiq urug'lilar; yopiq urug'lilar, bir va ikki pallalilar oilalari
7. Bakteriyalar, zamburug'lar, lishayniklar, viruslar
8. Zoologiya: bir hujayralilar, bo'shliqichlilar, chuvalchanglar
9. Mollyuskalar, bo'g'imoyoqlilar
10. Baliqlar, suvda hamda quruqlikda yashovchilar, sudralib yuruvchilar
11. Qushlar, sutemizuvchilar
12. Odam: to'qimalar, tayanch-harakat sistemasi
13. Qon, qon aylanishi, immunitet
14. Nafas olish, hazm qilish, moddalar almashinuvi
15. Ayirish, teri, endokrin sistema
16. Nerv sistemasi, oliy nerv faoliyati, sezgi a'zolari
17. Sitologiya: hujayra kimyoviy tarkibi va tuzilishi
18. Hujayrada moddalar va energiya almashinuvi, oqsil biosintezi
19. Ko'payish va individual rivojlanish
20. Genetika: Mendel qonunlari, masalalar
21. Genetika: jins genetikasi, irsiyat va o'zgaruvchanlik
22. Evolyutsiya
23. Ekologiya va biosfera

## Qoidalar

- @kimyo_noldann qoidalari (REJA.md) shu yerda ham amal qiladi: o'zbek lotin yozuvi, HTML, Telegram cheklovlari, har bir fakt va hisobni tekshirish.
- Imzo: `👉 @biokimyoatm`.
- ❗ BIOLOGIYA SAVOLLARI MANBAI (Najmiddin, 2026-12-13): mavzuga doir barcha biologiya savollari (16:00 yechimlar va kun misoli, 20:00 dagi `bio-yechim` biologiya savoli, yakshanba 10:30 biologiya testi) FAQAT u botga yuborgan sertifikat savollaridan olinadi: `kitob/bio-sertifikat-bank.json` (`python3 scripts/bio_bank.py` yangi fayllar qo'shilganda bankni qayta yasaydi, eski javoblar saqlanadi). Kimyo savollari avvalgidek.
  - Bankda kalit yo'q: har bir savolni o'zing yech; ishonching komil bo'lmasa (matn buzilgan, ikki javob to'g'ri ko'rinadi, rasm kerak) — olma. `"rasmli": true` savollarni matnli postga olma.
  - Savol matnidagi imlo/OCR xatolarini tuzat, ma'noni o'zgartirma; variant harflari asl testdagidek qoladi.
  - Ishlatilgach bankda `"javob"` va `"ishlatilgan"` (post fayli nomi) ni to'ldir; ishlatilgan savolni qayta olma. Postga `"manba": "kitob/bio-sertifikat-bank.json: ID, ID"` yoz (`bio-yechim` da `"manba_biologiya"`).
  - Haftaning mavzusiga mos savol yetmasa, eng yaqin mavzudagi (avval botanika bo'limlari) savolni ol.
- Bu kanalda QUIZ (viktorina) testlar YO'Q — foydalanuvchi so'rovi. Kimyo kanalining 20:00 quizlari bu kanalga nusxa qilinmaydi.
- 🏆 Sertifikat yechimlari (20:00): savol + variantlar ochiq; "✅ Javob va yechim" `<tg-spoiler>` ichida; yechim har bir variant nega to'g'ri/noto'g'ri ekanini tushuntiradi; oxirida 1 qatorli "💡 Usul" — shunday savollarni qanday ishlash kerakligi. Biologiya savoli haftaning biologiya mavzusidan, kimyo savoli @kimyo_noldann haftasining mavzusidan.
- ❗ SERTIFIKAT SAVOLLARI DARAJASI (Najmiddin, 2026-12-16: "Sertifikat savoli juda sayoz" — doimiy qoida): `bio-yechim` dagi kimyo savoli va `bio-yechim-kimyo` dagi 2 ta kimyo savoli haqiqiy milliy sertifikat B–A darajasida bo'lsin:
  - Har bir savol kamida 3–4 bosqichli hisob yoki bir necha tushunchani birlashtiradi (masalan: aralashma + issiqlik, ortiqcha modda + unum, ketma-ket/parallel reaksiyalar, plastinka massasi, gazlar portlashi, Hess qonuni, ikki tuz hosil bo'lishi, kristallogidrat, OQR tenglamasi + muhit ulushi).
  - Bir bosqichli savollar ("qaysi reaksiya o'rin olish?", "koeffitsientlar yig'indisi", "x g moddadan necha litr gaz", reaksiya belgilari) — TAQIQLANADI.
  - 4 ta variantning 3 tasi tipik xatodan kelib chiqqan chalg'ituvchi (ulushni almashtirish, koeffitsientni unutish, ortiqcha moddani unutish, massa/hajm ulushini adashtirish) — ularni Python bilan hisoblab chiqar.
  - Yechimda: tenglama(lar), bosqichma-bosqich hisob, tekshiruv (✔), "Tuzoqlar:" — har bir noto'g'ri variant qaysi xatodan chiqishi; oxirida "💡 Usul".
  - Barcha raqamlar (javob va chalg'ituvchilar) Python bilan qayta hisoblanadi; javob yaxlit, "chiroyli" sonlarga chiqadigan qilib tuziladi.
  - 20:00 post sarlavhasi ostida: "Daraja: milliy sertifikat (B–A), ko'p bosqichli". Namuna: 2026-12-16 … 2026-12-20 dagi `-bio-yechim` va `-bio-yechim-kimyo` postlari.
  - Biologiya savollari bankdan olinadi (o'zgarmaydi), lekin bankdan ham eng murakkablari (bir necha belgini juftlash, a/b bandli, hisobli) tanlansin; bir faktli oddiy savollarni oxirga qoldir.
- Mini-darslar: "qanday ishlash kerak" — yodlash usullari, jadval/sxema, masala yechish algoritmi, testdagi tuzoqlar.
- Biologiya haftalik testi: testlar/bio-SANA.json, `"format_nomi": "biologiya"`, 20 ta yopiq savol, izohlar bilan; PDF: `python3 scripts/pdf_test.py testlar/bio-SANA.json navbat/fayllar/bio-test-SANA.pdf` va `--javoblar`.

## 🖼 Kun misoli (rasmli savol) — 16:00 (2026-12-17 dan)

- 🧬 Biologiya: `"kanallar": ["@biokimyoatm"]`, fayl `SANAT1600-bio-kun-misoli.json` (biokimyo haftalik vazifasi tayyorlaydi). Kimyo kun misoli bu kanalga endi kelmaydi.
- `"tur": "rasm"`, `"fayl": "navbat/fayllar/kun-misoli-SANA.png"`, izoh (caption) ≤ 1024 belgi: "🖼 <b>Kun misoli</b> · fan", savol (a/b bandli bo'lishi mumkin), 4 variant, javob va yechim `<tg-spoiler>` ichida, "💡 Usul".
- Rasmni o'zing chiz: SVG → PNG, `scripts/rasmlar.py` yordamchilari. Internetdan rasm olma. PNG ni ochib ko'rib tekshir.

## 🏅 Botdagi "Sertifikat natijalari" bo'limi

- O'quvchilarning kanalga tashlangan milliy sertifikat natijalari botda yillar bo'yicha turadi: `bot/sertifikatlar.json`.
- Kanalga yangi sertifikat natijalari tashlansa, ularning post raqamlarini (t.me/biokimyoatm/RAQAM) shu faylga tegishli yil va bo'limga qo'shing (`"ids": "5100-5130"`), so'ng push — bot o'zi qayta joylanadi.
- Hozirgi ro'yxat: 2024 (iyun), 2025 (mart, aprel, iyun, noyabr, dekabr), 2026 (avgust, oktabr).

## 🧬 Yakshanba: biologiya milliy sertifikat savollari (2026-12-13 dan)

- Manba: Najmiddin botga yuborgan test fayllari — `kanal/yuklangan/`, navbati `kanal/bio-sertifikat-navbat.json` (har yakshanba `"sana": null` bo'lgan birinchisi olinadi, so'ng unga sana yoziladi).
- 2026-12-17 dan (kuniga 3 post): 20:00 — butun test (1–43) BITTA PDF da (`SANAT2000-bio-sertifikat-test.json`), 21:40 va 23:00 postlari YO'Q; javoblar dushanba 20:00 da (`SANAT2000-bio-sertifikat-javoblar.json`).
- Fayllar (2026-12-17 gacha shunday edi: `…T2140-bio-sertifikat-yozma`, `…T2300-…-javoblar`), PDF lar `navbat/fayllar/bio-sertifikat-SANA*.pdf` (pypdf bilan sahifalarga bo'linadi; .docx bo'lsa avval PDF ga aylantiriladi).
- Fayllarda javob kaliti yo'q. Kalitni Najmiddin botga yuborsa, shundan olinadi. Bo'lmasa savollar yechiladi, hisoblar Python bilan tekshiriladi, javoblar posti `"tasdiq": "kutilmoqda"` bilan qo'yiladi (Najmiddin botda ✅ bosmaguncha chiqmaydi). Ishonchsiz javob bo'lsa, oldindan ko'rishda belgilab qo'yiladi.
- Fayllarda boshqa kanallarning imzosi bor (masalan @MilliySertifikatBiologiya) — o'chirilmaydi.

## 📘 Kimyo qo‘llanma rasmlari

2026-12-17 dan faqat @kimyo_noldann da (20:00, kun testi bilan navbatma-navbat). Bu kanalga nusxa qilinmaydi.

