# @kimyo_noldann — kontent rejasi va qoidalari

Bu fayl har hafta kontent yaratadigan Claude uchun ko'rsatma.

## ✅ TASDIQLASH — HECH BIR POST NAJMIDDIN TASDIQLAMAGUNCHA CHIQMAYDI (doimiy qoida, 2026-12-16)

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
- ❗ (Najmiddin, 2026-12-17) Yangi yoki ko'chirilgan postlarda `tasdiq` maydoni BO'LMAYDI — yo'q bo'lsa avtomatik kutadi
  va botda ko'rsatiladi. Hech qachon o'zing `"tasdiq": "ha"` (yoki "kutilmoqda") yozma — faqat Najmiddin botda bosadi.
  Postni boshqa vaqtga ko'chirganda `tasdiq`, `tasdiq_id`, `_korik` va `_korik_iz` maydonlarini olib tashla — u qaytadan tasdiqqa boradi.
- Har bir postning `tasdiq_id` si = fayl nomi + ko'rik vaqti (`-DDHHMM`), shuning uchun eski tugma boshqa yoki
  ko'chirilgan postni tasdiqlamaydi.
- Tugmalarni `bot/poll.mjs` o'qiydi va qarorni navbat/ fayllariga yozib push qiladi (fayllar hali push qilinmagan
  bo'lsa, qaror saqlanib, 2 daqiqada qayta uriniladi).
- Yakshanba 19:00 dagi "Haftaning eng faol o'quvchilari" e'loni (bot) ham avval Najmiddinga keladi,
  "✅ Kanalga tashlash" bosilsagina chiqadi.
- `xabarlar/*.md` push qilinganda darhol yuborish o'chirildi — kanal postlari faqat navbat/ orqali.

## 🚫 QUIZ TESTLAR CHIQMAYDI (Najmiddin, 2026-12-17: "Quiz testlarni chiqarma") — doimiy qoida

- Kanallarga `"tur": "quiz"` va `"tur": "quizlar"` (Telegram viktorina) postlari QO'YILMAYDI: nazariya quizi (10:31),
  kun testi (20:00), shanba sertifikat quizlari, yakshanba quizlari — hammasi to'xtatildi.
- Navbatdagi tayyor quizlar o'chirilmadi: `kitob/quiz-zaxira/` ga ko'chirildi (kanalga chiqmaydi; savollar
  baribir botning adaptiv bankida — `kitob/testlar-2-qism.json`).
- 20:00 uyachasi — 📘 qo'llanma rasmi (qo'llanmalar tugagach: rasmli masala/kun misoli yoki matnli yechimli masala,
  javob `<tg-spoiler>` ichida). Nazariya darsi oxirida "pastdagi savol" deb yozilmaydi.
- Haftalik test (yakshanba 20:00, PDF) va dushanba javoblari quiz emas — ular qoladi.
- Quyidagi bo'limlardagi quizlarga oid eski ko'rsatmalar shu qoida bilan bekor qilingan.

## 🤖 BOT TUGMASI — dars va test postlarida (Najmiddin, 2026-12-28) — doimiy qoida

Kanal o'quvchini @yosh_kimyogar_bot ga olib borishi uchun quyidagi HAR BIR yangi postga ikkita maydon qo'shiladi
(matn, rasm, video va hujjat turlarida ishlaydi): `"tugma_matn"` va `"tugma_url": "https://t.me/yosh_kimyogar_bot?start=k-JOY"`.

| Post | tugma_matn | JOY |
|---|---|---|
| nazariya, mini-dars, kun misoli, masala | 🤖 Shu mavzudan test yechish | `m<N>` — N: `kitob/testlar-2-qism.json` dagi mavzu raqami (1–58), post mavzusiga eng yaqini |
| test e'loni | 🤖 Testgacha botda mashq qilish | `m<N>` — haftalik test mavzusi |
| hafta yakuni | 🤖 Bugungi 10 ta savol | `kun` |
| haftalik test PDF, javoblar PDF | 🤖 Testni botda yechish | `hafta` |

Yangilik, qo'llanma, reel, so'rovnoma va o'qituvchilar postiga tugma qo'yilmaydi. Havolani `scripts/tekshir.py` tekshiradi.
Allaqachon tasdiqlangan postga tugma qo'shma: o'zgargan post qayta tasdiqqa ketadi.

## Kunlik jadval (Toshkent vaqti, UTC+5) — 2026-12-17 dan, HAR KANALGA KUNIGA KO'PI BILAN 3 TA POST

Najmiddin (2026-12-17): "kuniga 6–8 ta post ko'p". Qoidalar: har kanalga kuniga 3 tadan ortiq post yo'q, postlar orasida
kamida 2 soat (yakshanba 19:00 reyting e'loni o'z joyida qoladi).
08:00 dagi yangilik va so'rovnomalar haftasiga 2 tadan oshmaydi; o'sha kuni 16:00 uyachasi bo'sh qoladi (3 ta chegara).
Ortiqcha postlar o'chirilmaydi — keyingi bo'sh uyachaga suriladi.

| Kun | 08:00 | 10:30 | 16:00 | 20:00 |
|-----|-------|-------|-------|-------|
| Dushanba | — | 📖 Nazariya | 🔑 O'tgan yakshanba testining javoblari PDF (`SANAT1600-javoblar.json`) | 📘 Qo'llanma / masala |
| Seshanba | — | 📖 Nazariya | 🖼 Kun misoli / masala (mini-dars) | 📘 Qo'llanma / masala |
| Chorshanba | 🖼 Kimyo yangiligi (rasmli) + story | 📖 Nazariya | — | 📘 Qo'llanma / masala |
| Payshanba | — | 📖 Nazariya | 🖼 Kun misoli / masala (mini-dars) | 📘 Qo'llanma / masala |
| Juma | 📊 So'rovnoma / 🤝 taklif yoki 2-yangilik | 📖 Nazariya | — | 📘 Qo'llanma / masala |
| Shanba | — | 📖 Nazariya | 👩‍🏫 O'qituvchilar uchun (yo'q bo'lsa masala) | 📘 Qo'llanma / sertifikat uslubidagi masala (matn) |
| Yakshanba | 📣 Test e'loni (rasmli) + story | — | 📋 Hafta yakuni | 📝 Haftalik test PDF (19:00 — bot reyting e'loni) |

- 10:30 — nazariya darsi (quizsiz).
- 16:00 — masala yoki kun misoli (`SANAT1600-kun-misoli.json`, 12:01 endi YO'Q) yoki mini-dars.
- 20:00 — qo'llanma rasmi (`SANAT2000-qollanma.json`); tugagach rasmli/matnli yechimli masala (quiz EMAS).
- Yakshanba 12:00 dagi quizlar va 12:01 kun misoli endi yo'q — kerak bo'lsa hafta ichidagi 20:00 / 16:00 uyachasiga qo'y.
- Dushanba javoblari 16:00 da: test e'loni, haftalik test PDF va hafta yakunida "Javoblar ertaga 16:00 da" deb yoz.
- Instagram story HAR KUNI chiqadi (2026-12-19, Najmiddin: "OK" — story har kuni bo'lsin): 08:00 da tasdiqlangan
  yangilik / fakt / test e'loni bo'lsa — undan (08:05), bo'lmasa o'sha kungi 10:30 nazariya darsidan (10:35).

## 🖼 Ertalabki yangilik (rasmli) va Instagram story

- Haftasiga 1–2 marta (chorshanba, ba'zan juma) 08:00: kimyodan haqiqiy yangilik yoki o'zbek tilida kam uchraydigan qiziq ma'lumot. Faqat tekshirilgan manbadan, o'ylab topma.
- Rasm: `python3 scripts/story.py post "KIMYO YANGILIGI" "Sarlavha" "Matn" "Manba: ..." navbat/fayllar/yangilik-SANA.png`
  (Instagram story uchun o'sha matn bilan `story` o'lchami, 1080×1920). Rasm pastida Telegram logosi + @kimyo_noldann va Instagram logosi + @akhmadjonov_najmiddin.
- Telegram izohi (≤ 1024 belgi) oxiri: `👉 @kimyo_noldann` va keyingi qatorda
  `📸 Instagram: <a href="https://www.instagram.com/akhmadjonov_najmiddin/">@akhmadjonov_najmiddin</a>`.
- Story Instagram'ga (@akhmadjonov_najmiddin) Metricool orqali 08:05 da chiqadi.
- 🤖 AVTOMATIK (2026-12-16, Najmiddin: "istoriyalarni o'zing qo'yib bor"): har kuni 07:17 da "Instagram — ertalabki story"
  rejalashtirilgan vazifasi o'sha kungi 08:00 kimyo postini (@kimyo_noldann ga ketadigan) oladi va FAQAT
  `"tasdiq": "ha"` bo'lsa (Najmiddin botda tasdiqlagan), shu matndan `scripts/story.py story ...` bilan 1080×1920
  rasm yasaydi (matn qisqartiriladi, faktlar o'zgartirilmaydi, oxirida "Batafsil: Telegram @kimyo_noldann"),
  Google Drive orqali Metricool'ga 08:05 STORY qilib qo'yadi va fayl nomini `kitob/story-rejalashtirilgan.txt` ga yozadi.
  Tasdiqlanmagan yoki rad etilgan post uchun story QO'YILMAYDI.
- 🔁 ZAXIRA (2026-12-19): o'sha kuni 08:00 posti yo'q yoki tasdiqlanmagan bo'lsa, vazifa o'sha kungi
  `SANAT1030-nazariya.json` (tasdiq "ha") dan story yasaydi: belgi "NAZARIYA · N-DARS", sarlavha — dars mavzusi,
  matn — darsning asosiy qoidalari va misoli (~450 belgi, faktlar o'zgartirilmaydi), Metricool'da 10:35 STORY.
  Vazifa kuniga ikki marta ishlaydi (07:17 va 10:17): 10:17 dagi ishga tushish faqat bugun hali story qo'yilmagan bo'lsa
  ishlaydi (masalan, 10:30 darsi 07:17 dan keyin tasdiqlangan bo'lsa). Kuniga bittadan ortiq ertalabki story yo'q.
- Yakshanba 08:00 — test e'loni rasmi (xuddi shu shablon, belgi "BUGUN · 20:00"), story ham.

## 🎬 Instagram reels → @kimyo_noldann (doimiy qoida, 2026-12-17)

Najmiddin: "Instagramga reels qo'yilsa, o'shani Telegram kimyo_noldann ga tashla, silkasi bilan".
- 🤖 AVTOMATIK: har kuni 21:47 (Toshkent) "Instagram reels → Telegram" rejalashtirilgan vazifasi Metricool'dan
  (brand 8098514, IGRE02/03/06) @akhmadjonov_najmiddin ning yangi reels'larini oladi. `kitob/reels-telegram.txt` da
  kodi bor yoki 2026-12-16 dan oldingi reels olinmaydi.
- Video: Firecrawl `influencers-club` → `content/details` (`post_id` = reel kodi) → `video_versions[0].url_original`
  (`fayl_url`). Bu havola 2–3 kunda eskiradi: `reel-yukla.yml` push bo'lgan zahoti videoni `navbat/fayllar/reel-KOD.mp4`
  ga yuklab commit qiladi (`korik.py` ham ko'rikdan oldin yuklaydi).
- Post: `navbat/SANAT HHMM-reel.json`, `tur: video`, faqat `["@kimyo_noldann"]`, `eni` 720, `boyi` 1280,
  `instagram_reel` = reel havolasi. Vaqt — `python3 scripts/bosh_uyacha.py` bergan keyingi bo'sh uyacha
  (kuniga ≤ 3 post, orasida ≥ 2 soat; 08:00 olinmaydi). Ortiqcha bo'lsa keyingi kunga suriladi.
- Izoh (≤ 1024 belgi, HTML): reel matnidan qisqa sarlavha + 1–3 gap (faktlar va hisoblar tekshiriladi, xato bo'lsa tuzatiladi
  yoki post qilinmaydi), hashtaglar 1–2 ta, keyin
  `📲 <a href="REEL">Instagram'da ko'ring</a> va do'stlaringizga ulashing`, `👉 @kimyo_noldann` va Instagram profili havolasi.
- `tasdiq` QO'YILMAYDI — post botda Najmiddinga boradi, u tasdiqlasagina chiqadi. Namuna: `navbat/2026-12-22T1600-reel.json`.

## 📖 Nazariya — kitobdan kunlik parcha (dushanba–shanba 10:30, quizsiz)

- Manba: `kitob/umumiy-kimyo-1.json` (Najmiddinning kitobi), boshidan oxirigacha ketma-ket. Qayerda to'xtaganini `kitob/HOLAT.md` dan ol va har hafta yangila.
- Post (`SANAT1030-nazariya.json`, `tur: matn`): "📖 <b>Nazariya · N-dars: Sarlavha</b>", bob nomi kursivda, kitob matni qisqa, sodda, ro'yxat va misollar bilan (≤ 1500 belgi), "💡" eslatma, oxirida `#nazariya`, `👉 @kimyo_noldann` va Instagram havolasi. Faqat @kimyo_noldann.
- (BEKOR, 2026-12-17) 10:31 — kanalning o'zida 1 ta QIYIN quiz (`tur: quiz`, `SANAT1031-nazariya-quiz.json`; 10:32 endi yo'q): o'sha parchaning o'quvchi adashadigan joyidan (tuzoq variantlar bilan), izohda nega to'g'ri.
- ✅ TASDIQLASH: yuqoridagi umumiy qoida. `tasdiq` maydonini QO'YMA (2026-12-17). Dars va quiz alohida guruh bo'lib
  ko'rsatilishi kerak bo'lsa, faqat `"tasdiq_id": "SANA-nazariya"` qo'yish mumkin.
- 📸 Dars quizlari Instagram story'ga CHIQMAYDI (2026-12-11, Najmiddin: "juda oson"). Story'ga faqat Najmiddin o'zi yuborgan
  sertifikat savollari qo'yiladi. "Kimyo — dars quizlari Instagram story" rejalashtirilgan vazifasi o'chirilgan; `scripts/quiz_story.py` qoldirildi.
- Namuna: 2026-12-11 … 2026-12-19 dagi nazariya fayllari.

## ❗ Quizlar soni (BEKOR — 2026-12-17 dan quiz chiqmaydi, yuqoriga qarang)

Kuniga ko'pi bilan BITTA quiz to'plami — 5 ta savol (20:00, qo'llanma bilan navbatma-navbat). Yakshanba 12:00 dagi quizlar olib tashlandi (2026-12-17). Nazariyadan keyingi 1 ta qiyin quiz (10:31) alohida qoladi.

## 📚 Test savollari manbai — Najmiddinning testlar to'plami (doimiy qoida)

- `kitob/testlar-2-qism.json` — "Kimyo. Mavzulashtirilgan testlar to'plami, 2-qism" (58 mavzu, 5941 savol, javob kaliti bilan).
  Tuzilishi: `mavzular["N"]` → `nom`, `savollar[]` (`n`, `bolim`, `daraja` 1–3, `savol`, `qosh` — qo'shimcha qatorlar, `variantlar` A–D, `javob`, `rasm`).
- 🎯 Shu to'plam botdagi **Adaptiv test** banki ham (`bot/build.py` → `adaptiv`, 2026-12-12 dan): kalitda xato topilsa, `kitob/testlar-2-qism.json` ning o'zida tuzat — bot o'zi yangilanadi. Kanal uchun ishlatilgan savollar botda ham qolaveradi, bu muammo emas.
- ❗ Najmiddin (2026-12-10): 1–2-darajali savollar kanal uchun juda oson. Kanalga chiqadigan HAR BIR savol (kun testi, nazariya quizi, kun misoli) kamida 3-darajali bo'lsin.
- BARCHA quizlar (KUNIGA BITTA to'plam, 5 ta savol: dushanba–shanba 20:00, qo'llanma bilan navbatma-navbat — FAQAT 3-daraja), nazariya quizlari (3-daraja, o'sha bo'lim) va
  🖼 Kun misoli (3-daraja, kitobda 4-daraja yo'q) shu to'plamdan olinadi, mavzular tartibida (1-mavzudan). Savol so'zma-so'z, javob kitob kalitidan —
  lekin har birini o'zing yechib tekshir; kalit xato bo'lsa, savolni olma. Rasmli/jadvalli yoki Telegram cheklovidan uzun savollarni o'tkazib yubor.
  Postga `"manba": "kitob/testlar-2-qism.json, M-mavzu: n1, n2, ..."` yoz — bir savol ikki marta ishlatilmasin (oldingi `manba`larni tekshir).
- Kun misoli rasmi: `scripts/story.py post "KUN MISOLI · 3-DARAJA" "<savol>" "A) ..\nB) ..\nC) ..\nD) .." "" navbat/fayllar/kun-misoli-SANA.png`;
  izohda savol, variantlar, `<tg-spoiler>` ichida javob va bosqichma-bosqich yechim, "💡 Usul". Namuna: 2026-12-22T1600-kun-misoli.json.
- Ishlatilganlar: 1-mavzu — 10–13-dek, 2-mavzu — 14–16-dek, 3-mavzu — 17–23-dek (3-darajalilar deyarli tugadi), 4-mavzu — 23–27-dek (3-daraja zaxira: 46, 48, 69, 71; 70 — 15-dars quizi). Nazariya quizlari 7- va 8-mavzudan ham olindi (8-mavzu: 84, 87, 104 ishlatilgan); haftalik test №3 (testlar/2026-12-27.json) 27-dekabrda Najmiddin so‘rovi bilan u yuborgan Nekov–Jurayev faylidagi 1-diagnostik testga almashtirildi; eski, 21-mavzudan tuzilgan OQR testi chiqmadi — zaxirada: kitob/test-zaxira/oqr-testi-2026-12-27.json. Keyingi hafta 4-mavzu qoldig'i va 5-mavzudan davom et. Haftalik test №4 (testlar/2027-01-03.json) 25–28-mavzulardan (eritmalar, massa ulushi, konsentratsiya, kristallogidratlar) olindi — ishlatilganlari o'sha fayldagi `manba` larda. Haftalik test №5 (testlar/2027-01-10.json) va 9-yanvar 20:00 sertifikat masalasi (111, 80) 29-mavzudan; 29-mavzuning 3-daraja zaxirasi: 19, 74 (shartida gaz hajmi yo'q — olinmasin), 81, 96, 107, 108, 110. Haftalik test №6 (testlar/2027-01-17.json) 12–14-mavzulardan (asoslar, kislotalar, tuzlar) — yopiq savollar manbasi o‘sha faylda; 15-yanvar 20:00 masala (12-mavzu: 65, 72) va 16-yanvar 20:00 sertifikat masalasi (14-mavzu: 55, 73). Keyingi haftalik test — 14-mavzu qoldig‘i (tuzlar, genetik bog‘lanish) yoki 7-mavzu (metallar) / 30-mavzu (pH).
- 3-mavzu 15-savol olinmadi: HNO₃ da azot valentligi IV (oksidlanish darajasi +5) — kalit noaniq.

## Mavzular ketma-ketligi

1. 7–13 dekabr: Atom tuzilishi, kimyoviy bog'lanish, modda miqdori ✅
2. 14–20 dekabr: Kimyoviy reaksiyalar turlari va tenglamalarni tenglashtirish ✅
3. 21–27 dekabr: Oksidlanish-qaytarilish reaksiyalari ✅
4. 28-dek – 3-yanvar: Eritmalar va konsentratsiya (massa ulushi, molyar konsentratsiya) ✅
5. 4–10 yanvar: Elektrolitik dissotsiatsiya, ion almashinish reaksiyalari ✅ (test №5)
6. 11–17 yanvar: Kislotalar, asoslar, tuzlar ✅ (test №6)
7. Metallar (umumiy xossalar, ishqoriy metallar)
8. Nometallar (galogenlar, kislorod, oltingugurt)
9. Azot va fosfor
10. Uglerod va kremniy
11. Organik kimyoga kirish, alkanlar
12. Alkenlar, alkinlar, arenlar
13. Spirtlar, aldegidlar, karbon kislotalar
14. Kimyoviy kinetika va muvozanat
15. Masalalar yechish haftasi (aralash)
So'ng 1-mavzudan qayta, yangi savollar bilan.

## Qoidalar

- O'zbek tili, lotin yozuvi (o‘, g‘ — U+2018 bilan). Sodda, o'quvchiga tushunarli.
- Matn postlari: HTML (`<b>`, `<i>`). Markdown ishlatilmaydi. Oxiriga skript o'zi imzo qo'shmaydi — `👉 @kimyo_noldann` ni o'zing qo'sh.
- Quiz to'plami: `{"tur": "quizlar", "daraja": "🟢" yoki "🔴", "oldin_matn": "...", "savollar": [{"savol", "variantlar", "togri", "izoh"}]}` — namunani 1-hafta fayllaridan ko'r. Savollar bir-birini takrorlamasin, oson → qiyin tartibda.
- Quiz: savol ≤ 300 belgi, variant ≤ 100, izoh ≤ 200, aniq 4 variant, to'g'ri javob o'rni har xil bo'lsin.
- Yangiliklar faqat haqiqiy, oxirgi 1–2 oydagi manbadan (web qidiruv). Manba nomini yoz. O'ylab topma. Yangilik topilmasa — kun fakti.
- Har bir hisob va javobni ikki marta tekshir: Z, massa sonlari, molyar massalar, konfiguratsiyalar.
- Dushanba 16:00 javoblar izohidagi kalit testlar/*.json bilan bir xil bo'lishi shart (kod bilan yasalsin).
- Fayl nomi: `navbat/YYYY-MM-DDTHH00-tur.json`, vaqt: `YYYY-MM-DDTHH:00:00+05:00`.
- Kundalik testlar oddiy testlar: faqat o'sha haftaning mavzusi bo'yicha, milliy sertifikat formatida EMAS.
- ❗ SERTIFIKAT DARAJASI (Najmiddin, 2026-12-16: "Sertifikat savoli juda sayoz"): "sertifikat" deb nomlangan har qanday savol (shanba 20:00 "Sertifikat uslubidagi savollar", haftalik testning ochiq savollari 36–40 va yozma masalalari 41–43, @biokimyoatm dagi kimyo yechimlari) haqiqiy milliy sertifikat B–A darajasida bo'lsin: ko'p bosqichli hisob, bir necha tushunchani birlashtirish, tipik xatolardan kelib chiqqan chalg'ituvchi variantlar, to'liq yechim va tekshiruv. Bir bosqichli savollarni olma. Shanba 20:00 uchun testlar to'plamidan eng murakkab 3-darajali (hisobli, ko'p bosqichli) savollarni tanla. Batafsil: REJA-BIOKIMYO.md, "SERTIFIKAT SAVOLLARI DARAJASI".
- Haftalik test — milliy sertifikat formatida, o'sha hafta mavzusi bo'yicha: 32 ta yopiq test, 3 ta moslashtirish (33–35), 5 ta ochiq javobli (36–40), 3 ta yozma masala 25 balldan (41–43), 180 daqiqa. testlar/2026-12-13.json — namuna. Botda ham shu test o‘zi yaxlit chiqadi (Najmiddin, 2026-12-24: "bitta 40 gacha keyin 41 42 43 qil, vaqt ber, alohida qilma"): avval 1–40 (100 daqiqa), keyin 41–43 (80 daqiqa); shuning uchun savollar soni aynan 32 + 3 + 5 + 3 bo‘lsin. Ochiq savolning yakuniy javobi SON bo‘lsin va `javob` da faqat shu son(lar) `<b>...</b>` ichida tursin — bot shu bilan tekshiradi (scripts/tekshir.py nazorat qiladi). Milliy variantlarning 36–43-savollari: kitob/ochiq-yozma.json.
- Guruh testi (Najmiddin, 2026-12-27: "sen test yaratib bersang men guruhga tashlasam"): `testlar/guruh/SANA.json`, push qilingach havola `https://t.me/yosh_kimyogar_bot?start=gr-SANA` Najmiddinga beriladi, guruhga uni o'zi tashlaydi. O'quvchi istagancha qayta ishlaydi, jadvalda oxirgi natija va "2 marta", "3 marta" ko'rinadi (2026-12-30). Faqat so'ralganda qilinadi, haftalik vazifaga kirmaydi. Batafsil: bot/README.md.
- PDF: `python3 scripts/pdf_test.py testlar/SANA.json navbat/fayllar/haftalik-test-SANA.pdf` va `... navbat/fayllar/javoblar-SANA.pdf --javoblar`. Yakshanba 08:00 — e'lon (`SANAT0800-test-elon.json`), 20:00 — test PDF (`SANAT2000-haftalik-test.json`), dushanba 16:00 — javoblar PDF (`SANAT1600-javoblar.json`), izohida 1-qism kaliti. Bot haftalik testni yakshanba 20:00 dan ochadi.
- Push qilishdan oldin: `python3 scripts/tekshir.py` xatosiz o'tsin.

## Kanallar (2026-12-17 dan)

- ⛔ **@biokimyoatm TO'XTATILGAN** (Najmiddin, 2026-12-17: "Biokimyo atmni uzib qo'y hammayoqdan"). Unga HECH NARSA
  chiqmaydi va forward ham qilinmaydi: yangi postlarga `"@biokimyoatm"` QO'SHMA (kimyo yangiliklari ham faqat
  `["@kimyo_noldann"]`). `scripts/korik.py` dagi `PAUZA` uni baribir avtomatik chiqarib tashlaydi (eski postlarda qolgan
  bo'lsa ham). Navbatdagi bio postlar `kitob/bio-zaxira/` da. Biokimyo haftalik vazifasi o'chirilgan. Bot endi
  @biokimyoatm obunasini so'ramaydi. Quyidagi @biokimyoatm qoidalari Najmiddin qayta yoqmaguncha ishlamaydi.
- @kimyo_noldann tavsifi `kanal/kimyo_noldann-tavsif.txt` da (push qilinsa kanalda yangilanadi). Unda boshqa kanal
  havolasi BO'LMASIN (Najmiddin, 2026-12-27: "faqat kimyo noldan qolsin").
- @yosh_kimyogar_bot profil rasmi `kanal/bot-profil.jpg` da ("YK" belgisi; push qilinsa botda yangilanadi).
- 🎮 Botda **O'yinlar** bo'limi bor (Najmiddin, 2026-12-30): 20 ta kimyo o'yini, bitta HTML sahifa (`oyinlar/`, GitHub Pages).
  Savolda xato topilsa `oyinlar/savollar.json` da tuzat, so'ng `python3 scripts/oyin_tekshir.py && python3 scripts/oyin_yasa.py`
  va `oyinlar/index.html` bilan birga push qil. Postdan shu bo'limga havola: `?start=k-oyin`, tugma matni «🎮 Botda o'ynash».
- @kimyo_noldann — FAQAT kimyo. Har bir kimyo postiga `"kanallar": ["@kimyo_noldann"]` qo'y.
- @biokimyoatm — haftada faqat 3 yangilik + 3 qo'llanma (REJA-BIOKIMYO.md). Kimyodan unga faqat quyidagilar boradi:
  - (18-dek dan test e'loni va bot reytingi @biokimyoatm ga forward QILINMAYDI — u kanalda haftada faqat 6 post);
  - seshanba/payshanba/shanba 20:00 dagi 1–2 ta kimyo qo'llanmasi (biokimyo vazifasi qo'shadi);
  - chorshanba va juma 08:00 kimyo yangiligi — `"kanallar": ["@kimyo_noldann", "@biokimyoatm"]` (forward; Najmiddin
    2026-12-17: bio kanalda haftada 3 yangilik + 3 qo'llanma, REJA-BIOKIMYO.md).
- Kimyo kun misoli, 20:00 qo'llanma posti, haftalik test PDF va dushanba javoblari @biokimyoatm ga KETMAYDI
  (istisno: haftada 1–2 ta kimyo 20:00 qo'llanma posti `kanallar` iga @biokimyoatm qo'shilib forward qilinadi —
  alohida nusxa post YO'Q, takror bo'lmasin; REJA-BIOKIMYO.md).
- Matnlarda doim `@kimyo_noldann` yoz — @biokimyoatm ga nusxa bo'lsa u avtomatik o'sha kanal nomiga almashadi
  (faqat bio postida kimyo kanalini eslatish kerak bo'lsa `t.me/kimyo_noldann` deb yoz).

## 🖼 Kun misoli (rasmli savol) — 16:00 (seshanba, payshanba; 2026-12-17 dan)

- 🧪 Kimyo: `"kanallar": ["@kimyo_noldann"]`, fayl `SANAT1600-kun-misoli.json` (kimyo haftalik vazifasi tayyorlaydi).
- 🧬 Biologiya kun misoli — faqat @biokimyoatm, REJA-BIOKIMYO.md.
- `"tur": "rasm"`, `"fayl": "navbat/fayllar/kun-misoli-SANA.png"`, izoh (caption) ≤ 1024 belgi: "🖼 <b>Kun misoli</b> · fan", savol (a/b bandli bo'lishi mumkin), 4 variant, javob va yechim `<tg-spoiler>` ichida, "💡 Usul".
- Rasmni o'zing chiz: SVG → PNG, `scripts/rasmlar.py` yordamchilari (ramka, raqam, orbitallar, saqla). Internetdan rasm olma. Raqamli ko'rsatkichlar qisqa va kesishmasin. PNG ni ochib ko'rib tekshir.
- Mavzu — o'sha haftaning mavzusi.

## 📘 Qo‘llanma rasmlari — 20:00 da kun testi bilan navbatma-navbat (2026-12-17 dan)

- 15 ta rasm, yuqoridagi 15 mavzu tartibida: formulalar, qoidalar, sifat reaksiyalari va bitta yechilgan misol.
  Mazmun: `scripts/qollanma_mazmun.py`; tekshiruv: `python3 scripts/qollanma_tekshir.py` (tenglamalar atomlar bo‘yicha, misollar qayta hisoblanadi);
  rasm: `python3 scripts/qollanma_rasm.py navbat/fayllar [raqamlar]` → `navbat/fayllar/qollanma-NN.png`.
- Postlar: `SANAT2000-qollanma.json`, `tur: rasm`, FAQAT @kimyo_noldann (`"kanallar": ["@kimyo_noldann"]`), `tasdiq` maydonisiz.
  Seriya: 18-dek … 4-yan, dushanba–shanba 20:00. @biokimyoatm ga shulardan haftada 1–2 tasi forward qilinadi (REJA-BIOKIMYO.md).
- Mazmun o‘zgarsa: tekshir → rasmni qayta yasa → push.

