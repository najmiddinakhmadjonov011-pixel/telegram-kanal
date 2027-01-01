# @biokimyoatm — biologiya + kimyo kanali: reja va qoidalar

## ⛔ KANAL TO'XTATILGAN (Najmiddin, 2026-12-17: "Biokimyo atmni uzib qo'y hammayoqdan")

@biokimyoatm ga hozircha HECH NARSA chiqmaydi: yangilik, qo'llanma, forward — hammasi to'xtatilgan
("3 yangilik + 3 qo'llanma" qoidasi ham pauzada). Nima qilingan:
- navbatdagi barcha bio postlar (17–31-dekabr) `kitob/bio-zaxira/` ga ko'chirilgan, rasmlari `kitob/bio-zaxira/fayllar/` da;
- `scripts/korik.py` → `PAUZA = {"@biokimyoatm"}`: `yubor.py` bu kanalga yubormaydi va forward qilmaydi,
  postning `kanallar` ida qolgan bo'lsa ham (faqat shu kanalga mo'ljallangan post "PAUZA" deb o'tkazib yuboriladi);
- "Biokimyo kanal — haftalik kontent" vazifasi (shanba 13:47) o'chirilgan; kimyo vazifasi @biokimyoatm qo'shmaydi;
- bot (bot/src) endi @biokimyoatm obunasini talab qilmaydi va matnlarda/sertifikatda uni eslatmaydi
  (eski sertifikat natijalari hali ham shu kanal postlaridan nusxa qilinadi — `bot/sertifikatlar.json`).
Bot kanaldan chiqarilmagan, tokenlarga tegilmagan. Qayta yoqish: Najmiddin aytsa — `PAUZA` dan olib tashlash,
vazifani yoqish, zaxiradagi postlarni yangi sanalar bilan (tasdiq maydonlarisiz) navbatga qaytarish.
Pastdagi qoidalar tarix uchun saqlangan.

Umumiy kanal: maktab o'quvchilari, abituriyentlar (DTM kimyo-biologiya bloki), milliy sertifikat
(biologiya va kimyo), tibbiyotga kiruvchilar. Kimyo qismi @kimyo_noldann dan olinadi, biologiya va
yechimli sertifikat savollari shu kanal uchun alohida tayyorlanadi.

## ✅ TASDIQLASH (REJA.md dagi bilan bir xil) — HECH BIR POST NAJMIDDIN TASDIQLAMAGUNCHA CHIQMAYDI (doimiy qoida, 2026-12-16)

Najmiddin: "Men tasdiqlamagan xabar chiqmaydi." @kimyo_noldann va @biokimyoatm ga ketadigan HAR BIR post
(yangilik, dars, quiz, test, PDF, rasm, so'rovnoma, tahrir, haftalik e'lon — hammasi) avval botda
Najmiddinga shaxsiy xabar bo'lib boradi, u "✅ Tasdiqlash" ni bosgandan keyingina kanalga chiqadi.

- Qanday ishlaydi (`scripts/korik.py`, `scripts/yubor.py`) — Najmiddin, 2026-12-17: "Haftalik hammasini menga
  alohidadan tashla va tasdiqlash ham alohida bo'lsin". Soatlik jadval ishi sanasi bugundan 7 kun ichidagi HAR BIR
  postni botda ALOHIDA yuboradi: sarlavha (kun, vaqt, kanal, fayl), post o'zi va shu postning o'z
  "✅ Tasdiqlash" / "❌ Chiqarmaslik" tugmalari. Guruh tasdig'i yo'q. Birinchi marta butun hafta keladi,
  keyin har kuni ertalab 7 kundan keyingi kunning postlari. Tasdiqdan keyin post o'zgarsa (matn, vaqt, fayl, kanal),
  eski tasdiq bekor bo'ladi va post "✏️ O‘ZGARGAN" belgisi bilan qayta keladi (`_korik_iz`).
- `yubor.py` FAQAT `"tasdiq": "ha"` bo'lgan postni yuboradi (`--hammasi-hozir` bilan ham). Tasdiq kechiksa post kutadi
  va tasdiqdan keyingi soatlik ishda chiqadi. "❌" bosilsa — chiqmaydi (yuborilgan/ ga `"tasdiq": "rad"` bilan o'tadi).
  Vaqti 12 soatdan ko'p o'tib ketgan, ko'rsatilmagan post ko'rsatilmaydi ham, chiqmaydi ham.
- ❗ (Najmiddin, 2026-12-17) Yangi yoki ko'chirilgan postlarda `tasdiq` maydoni BO'LMAYDI. Hech qachon o'zing
  `"tasdiq": "ha"` (yoki "kutilmoqda") yozma. Postni ko'chirganda `tasdiq`, `tasdiq_id`, `_korik` ni olib tashla.
- Har bir postning `tasdiq_id` si = fayl nomi + ko'rik vaqti (`-DDHHMM`) — eski tugma boshqa postni tasdiqlamaydi.
- Tugmalarni `bot/poll.mjs` o'qiydi va qarorni navbat/ fayllariga yozib push qiladi (fayllar hali push qilinmagan
  bo'lsa, qaror saqlanib, 2 daqiqada qayta uriniladi).
- Yakshanba 19:00 dagi "Haftaning eng faol o'quvchilari" e'loni (bot) ham avval Najmiddinga keladi,
  "✅ Kanalga tashlash" bosilsagina chiqadi.
- `xabarlar/*.md` push qilinganda darhol yuborish o'chirildi — kanal postlari faqat navbat/ orqali.

## Kunlik jadval (Toshkent vaqti) — 2026-12-17 dan, KUNIGA KO'PI BILAN 3 TA POST

Najmiddin (2026-12-17): kanal biologiya va sertifikat savollari uchun; kuniga 3 tadan ortiq post yo'q, orasida
kamida 2 soat. Kimyodan yakshanba 08:00 haftalik test e'loni, 19:00 reyting va chorshanba/juma 08:00 kimyo
yangiligi forward qilinadi.

### ❗ KANALDA HAFTADA FAQAT 6 POST (Najmiddin, 2026-12-17, 18-dek dan)

Najmiddin tanlovi: "Faqat 3 yangilik + 3 qo'llanma". @biokimyoatm ga boshqa hech narsa chiqmaydi: sertifikat yechimlari,
bio darslar, kun misoli, bio haftalik test, bio sertifikat PDF, so'rovnoma/taklif, kimyo test e'loni forwardi va bot
reyting forwardi TO'XTATILDI. 18-dek dan keyingi shunday postlar o'chirilmadi — `kitob/bio-zaxira/` ga olindi.
Quyidagi "Kunlik jadval" va undan keyingi bo'limlar (sertifikat, bio test) Najmiddin qayta yoqmaguncha ishlatilmaydi.

| Kun | 08:00 | Qo'llanma |
|-----|-------|-------|
| Seshanba | 🧬 Biologiya yangiligi | 📘 Qo'llanma (bio 10:30 yoki kimyo 20:00 forward) |
| Chorshanba | 🔬 Kimyo yangiligi (forward) | — |
| Payshanba | — | 📘 Qo'llanma (bio 10:30 yoki kimyo 20:00 forward) |
| Juma | 🔬 Kimyo yangiligi (forward) | — |
| Shanba | — | 📘 Qo'llanma (bio 10:30 yoki kimyo 20:00 forward) |

### 📰📘 HAR HAFTA: 3 ta yangilik + 3 ta qo'llanma (Najmiddin, 2026-12-17)

"Biokimyo atmga haftada 3 tadan yangilik kimyo biologiyadan, 3 ta qo'llanma haftada kimyo biodan" — "haftasiga shu yetadi":
ko'pi ham, kami ham emas.
- Yangilik (3 ta): seshanba 08:00 🧬 biologiya yangiligi (`SANAT0800-bio-yangilik.json`) + chorshanba va juma 08:00
  🔬 kimyo yangiligi — kimyo postining `"kanallar": ["@kimyo_noldann", "@biokimyoatm"]` (forward). Kimyo yangiligi
  bo'lmagan haftada uning o'rniga biologiya yangiligi qo'y (haftada jami 3 ta bo'lsin).
- Qo'llanma (3 ta): seshanba, payshanba, shanba — biologiya 10:30 `SANAT1030-bio-qollanma.json`, `"kanallar": ["@biokimyoatm"]`,
  `tur: rasm`, `tasdiq` maydonisiz. Biologiya va kimyo navbatma-navbat (bir hafta 2 bio + 1 kimyo, keyingisi 1 bio + 2 kimyo).
  - Biologiya: `BIO_KARTALAR` (`scripts/qollanma_mazmun.py`), rasm: `python3 scripts/qollanma_rasm.py --bio navbat/fayllar`
    → `bio-qollanma-NN.png`. Yangi mavzu qo'shsang: faktlarni darslikdan tekshir, misolni Python bilan qayta hisobla, rasmni ochib ko'r.
  - Kimyo: alohida post YOZILMAYDI — o'sha kuni (seshanba/payshanba/shanba) @kimyo_noldann dagi 20:00 qo'llanma
    postining `kanallar` iga `"@biokimyoatm"` qo'shiladi (forward). Sabab (Najmiddin, 2026-12-17: "Takrorlanganlari ko'p"):
    bir rasm ikki post bo'lib botga ikki marta kelardi. `scripts/tekshir.py` endi bitta fayl ikki postda bo'lsa xato beradi.
- Shu 3 + 3 ga quiz kirmaydi; kuniga 3 post va 2 soat oraliq chegarasi saqlanadi.

| Kun | 08:00 | 10:30 | 16:00 | 20:00 |
|-----|-------|-------|-------|-------|
| Dushanba | — | 📘 Mini-dars (yangi hafta mavzusi bilan) | 🔑 Yakshanbadagi biologiya testlari javoblari | 🏆 Sertifikat savollari yechimi |
| Seshanba | 🧬 Biologiya yangiligi | 📘 Qo'llanma (bio/kimyo) | — | 🏆 Sertifikat savollari yechimi |
| Chorshanba | 🔬 Kimyo yangiligi (forward) | — | 🧬 Biologiya masala/kun misoli (2 ta bank savoli yoki rasmli) | 🏆 Sertifikat savollari yechimi |
| Payshanba | 📊 So'rovnoma yoki 🤝 taklif | 📘 Qo'llanma (bio/kimyo) | — | 🏆 Sertifikat savollari yechimi |
| Juma | 🔬 Kimyo yangiligi (forward) | — | 🧬 Biologiya masala/kun misoli | 🏆 Sertifikat savollari yechimi |
| Shanba | — | 📘 Qo'llanma (bio/kimyo) | 🧬 Biologiya masala/kun misoli | 🏆 Sertifikat savollari yechimi |
| Yakshanba | 📣 Kimyo test e'loni (forward) | 🧬 Biologiya haftalik testi PDF | 📋 Hafta yakuni (sertifikat testi bo'lmasa) | 🧬 Biologiya milliy sertifikat savollari PDF (19:00 — reyting forward) |

- 10:30 (`SANAT1030-bio-dars.json`) — "qanday ishlash kerak" mini-darsi, biologiya va kimyo navbatma-navbat; endi faqat dushanba
  (seshanba/payshanba/shanba 10:30 — qo'llanma, chorshanba/juma 08:00 yangilik bor, 3 post chegarasi).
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

## 📘 Qo‘llanma rasmlari (biologiya + kimyo)

Haftada 3 ta: seshanba, payshanba, shanba 10:30 — yuqoridagi "HAR HAFTA: 3 ta yangilik + 3 ta qo'llanma" bo'limiga qara.
Kimyo kanalidagi 20:00 qo'llanma postlari forward qilinmaydi — bu kanal uchun alohida `bio-qollanma` posti yoziladi.

