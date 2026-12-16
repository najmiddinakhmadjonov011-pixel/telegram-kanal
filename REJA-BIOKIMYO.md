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
- Yangi post yasaganda `tasdiq` maydonini qo'yish SHART EMAS — yo'q bo'lsa avtomatik kutadi. Hech qachon o'zing
  `"tasdiq": "ha"` yozma (faqat Najmiddin botda bosadi yoki chatda aniq aytsa).
- Ko'rikdan keyin guruhga yangi post qo'shilsa, u `…-SSDD` qo'shimchali alohida guruh bo'lib yana ko'rsatiladi.
- Tugmalarni `bot/poll.mjs` o'qiydi va qarorni navbat/ fayllariga yozib push qiladi (fayllar hali push qilinmagan
  bo'lsa, qaror saqlanib, 2 daqiqada qayta uriniladi).
- Yakshanba 19:00 dagi "Haftaning eng faol o'quvchilari" e'loni (bot) ham avval Najmiddinga keladi,
  "✅ Kanalga tashlash" bosilsagina chiqadi.
- `xabarlar/*.md` push qilinganda darhol yuborish o'chirildi — kanal postlari faqat navbat/ orqali.

## Kunlik jadval (Toshkent vaqti)

| Vaqt  | Post | Manba |
|-------|------|-------|
| 08:00 | Dush, Chor, Jum — kimyo yangiligi; Sesh, Pay, Shan — 🧬 biologiya yangiligi | kimyo: nusxa; biologiya: shu kanal |
| 12:00 | 🧬 Biologiya: 2 ta sertifikat savoli yechimi bilan (spoyler) | shu kanal |
| 16:00 | Mini-dars "qanday ishlash kerak": biologiya va kimyo navbatma-navbat | shu kanal |
| 18:00 | 🏆 Sertifikat savollari yechimi: 1 ta biologiya + 1 ta kimyo, bosqichma-bosqich, yechim spoyler ichida | shu kanal |
| 20:00 | 🧪 Kimyo: 2 ta sertifikat savoli yechimi bilan (spoyler) | shu kanal |
| Yakshanba 08:00 | Kimyo testi e'loni: "bugun 20:00 da milliy sertifikat nazorat testi" | kimyo: nusxa |
| Yakshanba 10:00 | 🧬 Biologiya haftalik testi PDF (20 savol) | shu kanal |
| Yakshanba 16:00 | Hafta yakuni + keyingi hafta mavzulari | shu kanal |
| Yakshanba 20:00 / 20:01 | Kimyo haftalik testi PDF (nusxa) / biologiya javoblari PDF | ikkalasi |
| Yakshanba 20:00 / 21:40 | 🧬 Biologiya milliy sertifikat savollari: 1-qism (1–40) / 2-qism yozma (41–43) | shu kanal |
| Yakshanba 23:00 | 🔑 Biologiya sertifikat savollari javoblari (3 soatdan keyin) | shu kanal |
| Dushanba 10:00 | Kimyo testi javoblari (nusxa) | kimyo: nusxa |
| Juma 16:01 | So'rovnoma | shu kanal |
| Juma 19:59 | "Do'stingizni taklif qiling" | shu kanal |

Nusxa: @kimyo_noldann postiga `"kanallar": ["@kimyo_noldann", "@biokimyoatm"]` qo'yiladi.
Shu kanalning o'z postlari: `"kanallar": ["@biokimyoatm"]`, fayl nomi `...-bio-....json`.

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
- ❗ BIOLOGIYA SAVOLLARI MANBAI (Najmiddin, 2026-12-13): mavzuga doir barcha biologiya savollari (12:00 yechimlar, 18:00 dagi biologiya savoli, 12:01 biologiya Kun misoli, yakshanba 10:00 biologiya testi) FAQAT u botga yuborgan sertifikat savollaridan olinadi: `kitob/bio-sertifikat-bank.json` (`python3 scripts/bio_bank.py` yangi fayllar qo'shilganda bankni qayta yasaydi, eski javoblar saqlanadi). Kimyo savollari avvalgidek.
  - Bankda kalit yo'q: har bir savolni o'zing yech; ishonching komil bo'lmasa (matn buzilgan, ikki javob to'g'ri ko'rinadi, rasm kerak) — olma. `"rasmli": true` savollarni matnli postga olma.
  - Savol matnidagi imlo/OCR xatolarini tuzat, ma'noni o'zgartirma; variant harflari asl testdagidek qoladi.
  - Ishlatilgach bankda `"javob"` va `"ishlatilgan"` (post fayli nomi) ni to'ldir; ishlatilgan savolni qayta olma. Postga `"manba": "kitob/bio-sertifikat-bank.json: ID, ID"` yoz (18:00 da `"manba_biologiya"`).
  - Haftaning mavzusiga mos savol yetmasa, eng yaqin mavzudagi (avval botanika bo'limlari) savolni ol.
- Bu kanalda QUIZ (viktorina) testlar YO'Q — foydalanuvchi so'rovi. Kimyo kanalining 20:00 quizlari bu kanalga nusxa qilinmaydi.
- 18:00 yechimlar: savol + variantlar ochiq; "✅ Javob va yechim" `<tg-spoiler>` ichida; yechim har bir variant nega to'g'ri/noto'g'ri ekanini tushuntiradi; oxirida 1 qatorli "💡 Usul" — shunday savollarni qanday ishlash kerakligi. Biologiya savoli haftaning biologiya mavzusidan, kimyo savoli @kimyo_noldann haftasining mavzusidan.
- ❗ SERTIFIKAT SAVOLLARI DARAJASI (Najmiddin, 2026-12-16: "Sertifikat savoli juda sayoz" — doimiy qoida): 18:00 dagi kimyo savoli va 20:00 dagi 2 ta kimyo savoli haqiqiy milliy sertifikat B–A darajasida bo'lsin:
  - Har bir savol kamida 3–4 bosqichli hisob yoki bir necha tushunchani birlashtiradi (masalan: aralashma + issiqlik, ortiqcha modda + unum, ketma-ket/parallel reaksiyalar, plastinka massasi, gazlar portlashi, Hess qonuni, ikki tuz hosil bo'lishi, kristallogidrat, OQR tenglamasi + muhit ulushi).
  - Bir bosqichli savollar ("qaysi reaksiya o'rin olish?", "koeffitsientlar yig'indisi", "x g moddadan necha litr gaz", reaksiya belgilari) — TAQIQLANADI.
  - 4 ta variantning 3 tasi tipik xatodan kelib chiqqan chalg'ituvchi (ulushni almashtirish, koeffitsientni unutish, ortiqcha moddani unutish, massa/hajm ulushini adashtirish) — ularni Python bilan hisoblab chiqar.
  - Yechimda: tenglama(lar), bosqichma-bosqich hisob, tekshiruv (✔), "Tuzoqlar:" — har bir noto'g'ri variant qaysi xatodan chiqishi; oxirida "💡 Usul".
  - Barcha raqamlar (javob va chalg'ituvchilar) Python bilan qayta hisoblanadi; javob yaxlit, "chiroyli" sonlarga chiqadigan qilib tuziladi.
  - 20:00 post sarlavhasi ostida: "Daraja: milliy sertifikat (B–A), ko'p bosqichli". Namuna: 2026-12-16 … 2026-12-20 dagi `-bio-yechim` va `-bio-yechim-kimyo` postlari.
  - Biologiya savollari bankdan olinadi (o'zgarmaydi), lekin bankdan ham eng murakkablari (bir necha belgini juftlash, a/b bandli, hisobli) tanlansin; bir faktli oddiy savollarni oxirga qoldir.
- Mini-darslar: "qanday ishlash kerak" — yodlash usullari, jadval/sxema, masala yechish algoritmi, testdagi tuzoqlar.
- Biologiya haftalik testi: testlar/bio-SANA.json, `"format_nomi": "biologiya"`, 20 ta yopiq savol, izohlar bilan; PDF: `python3 scripts/pdf_test.py testlar/bio-SANA.json navbat/fayllar/bio-test-SANA.pdf` va `--javoblar`.

## 🖼 Kun misoli (rasmli savol) — har kuni 12:01

- Dushanba, chorshanba, juma, yakshanba — 🧪 kimyo: `"kanallar": ["@kimyo_noldann", "@biokimyoatm"]`, fayl `SANAT1201-kun-misoli.json` (kimyo haftalik vazifasi tayyorlaydi).
- Seshanba, payshanba, shanba — 🧬 biologiya: `"kanallar": ["@biokimyoatm"]`, fayl `SANAT1201-bio-kun-misoli.json` (biokimyo haftalik vazifasi tayyorlaydi).
- `"tur": "rasm"`, `"fayl": "navbat/fayllar/kun-misoli-SANA.png"`, izoh (caption) ≤ 1024 belgi: "🖼 <b>Kun misoli</b> · fan", savol (a/b bandli bo'lishi mumkin), 4 variant, javob va yechim `<tg-spoiler>` ichida, "💡 Usul".
- Rasmni o'zing chiz: SVG → PNG, `scripts/rasmlar.py` yordamchilari (ramka, raqam, orbitallar, saqla). Internetdan rasm olma. Raqamli ko'rsatkichlar qisqa va kesishmasin. PNG ni ochib ko'rib tekshir.
- Mavzu — o'sha haftaning mavzusi. Namuna: 2026-12-09 … 2026-12-13 dagi kun-misoli fayllari va scripts/rasmlar.py.

## 🏅 Botdagi "Sertifikat natijalari" bo'limi

- O'quvchilarning kanalga tashlangan milliy sertifikat natijalari botda yillar bo'yicha turadi: `bot/sertifikatlar.json`.
- Kanalga yangi sertifikat natijalari tashlansa, ularning post raqamlarini (t.me/biokimyoatm/RAQAM) shu faylga tegishli yil va bo'limga qo'shing (`"ids": "5100-5130"`), so'ng push — bot o'zi qayta joylanadi.
- Hozirgi ro'yxat: 2024 (iyun), 2025 (mart, aprel, iyun, noyabr, dekabr), 2026 (avgust, oktabr).

## 🧬 Yakshanba: biologiya milliy sertifikat savollari (2026-12-13 dan)

- Manba: Najmiddin botga yuborgan test fayllari — `kanal/yuklangan/`, navbati `kanal/bio-sertifikat-navbat.json` (har yakshanba `"sana": null` bo'lgan birinchisi olinadi, so'ng unga sana yoziladi).
- Vaqt va bo'linish @kimyo_noldann sertifikat testi bilan bir xil: 20:00 — 1-qism (1–40, PDF), 21:40 — 2-qism yozma ish (41–43, PDF), 23:00 — javoblar (20:00 dan 3 soat keyin).
- Fayllar: `SANAT2000-bio-sertifikat-test.json`, `SANAT2140-bio-sertifikat-yozma.json`, `SANAT2300-bio-sertifikat-javoblar.json`, PDF lar `navbat/fayllar/bio-sertifikat-SANA*.pdf` (pypdf bilan sahifalarga bo'linadi; .docx bo'lsa avval PDF ga aylantiriladi). Testda yozma qism bo'lmasa, 21:40 posti bo'lmaydi.
- Fayllarda javob kaliti yo'q. Kalitni Najmiddin botga yuborsa, shundan olinadi. Bo'lmasa savollar yechiladi, hisoblar Python bilan tekshiriladi, javoblar posti `"tasdiq": "kutilmoqda"` bilan qo'yiladi (Najmiddin botda ✅ bosmaguncha chiqmaydi). Ishonchsiz javob bo'lsa, oldindan ko'rishda belgilab qo'yiladi.
- Fayllarda boshqa kanallarning imzosi bor (masalan @MilliySertifikatBiologiya) — o'chirilmaydi.

## 📘 Kimyo qo‘llanma rasmlari (nusxa)

Har kuni 14:00 (2026-12-17 … 2026-12-31) — @kimyo_noldann bilan bir xil qo‘llanma rasmi, botda tasdiqlangandan keyin. Batafsil: REJA.md, "Qo‘llanma rasmlari".
