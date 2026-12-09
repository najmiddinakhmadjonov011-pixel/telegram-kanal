# @kimyo_noldann — kontent rejasi va qoidalari

Bu fayl har hafta kontent yaratadigan Claude uchun ko'rsatma.

## Kunlik jadval (Toshkent vaqti, UTC+5)

| Vaqt  | Dushanba–Shanba                                     | Yakshanba                          |
|-------|-----------------------------------------------------|------------------------------------|
| 08:00 | Kimyo yangiligi (Dush, Chor, Jum, Shan) yoki kun fakti (Sesh, Pay) | Haftalik PDF test — milliy sertifikat formatida |
| 12:00 | 10 ta quiz — 🟢 7–9-sinf                             | 10 ta quiz — 🟢 7–9-sinf             |
| 16:00 | Mini-dars; Chorshanba va Shanba — 👩‍🏫 o'qituvchilar uchun | Hafta yakuni + keyingi hafta mavzusi |
| 20:00 | 10 ta quiz — 🔴 mustahkamlash testi (o'sha hafta mavzusi, oddiy test). SHANBA 20:00 — sertifikat uslubidagi 10 ta qiyin savol | Javoblar PDF (kalit + to'liq yechimlar) |

Haftada 28 ta asosiy post + faollik uchun 3 ta qo'shimcha post: seshanba 16:01 va juma 16:01 — oddiy so'rovnoma (`"tur": "sorovnoma"`, mavzu yoki kanal haqida fikr so'rash), juma 19:59 — "do'stingizni taklif qiling" posti (qadalgan bepul qo'llanmani eslatib). Asosiy postlar: ulardan 13 tasi `quizlar` turida (har birida kamida 10 ta savol — jami 130+ savol). Bir haftaning barcha postlari bitta mavzu atrofida bo'ladi.

## Mavzular ketma-ketligi

1. 7–13 dekabr: Atom tuzilishi, kimyoviy bog'lanish, modda miqdori ✅
2. Kimyoviy reaksiyalar turlari va tenglamalarni tenglashtirish
3. Oksidlanish-qaytarilish reaksiyalari
4. Eritmalar va konsentratsiya (massa ulushi, molyar konsentratsiya)
5. Elektrolitik dissotsiatsiya, ion almashinish reaksiyalari
6. Kislotalar, asoslar, tuzlar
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
- Yakshanba 20:00 izohidagi kalit testlar/*.json bilan bir xil bo'lishi shart (kod bilan yasalsin).
- Fayl nomi: `navbat/YYYY-MM-DDTHH00-tur.json`, vaqt: `YYYY-MM-DDTHH:00:00+05:00`.
- Kundalik testlar oddiy testlar: faqat o'sha haftaning mavzusi bo'yicha, milliy sertifikat formatida EMAS.
- Haftalik test — milliy sertifikat formatida, o'sha hafta mavzusi bo'yicha: 32 ta yopiq test, 3 ta moslashtirish (33–35), 5 ta ochiq javobli (36–40), 3 ta yozma masala 25 balldan (41–43), 180 daqiqa. testlar/2026-12-13.json — namuna.
- PDF: `python3 scripts/pdf_test.py testlar/SANA.json navbat/fayllar/haftalik-test-SANA.pdf` va `... navbat/fayllar/javoblar-SANA.pdf --javoblar`. Yakshanba 20:00 — javoblar PDF (hujjat), izohida 1-qism kaliti.
- Push qilishdan oldin: `python3 scripts/tekshir.py` xatosiz o'tsin.

## Kanallar

Postlar sukut bo'yicha faqat @kimyo_noldann ga chiqadi. Quyidagilar @biokimyoatm ga ham nusxa qilinadi —
ularga `"kanallar": ["@kimyo_noldann", "@biokimyoatm"]` qo'yiladi:
- dushanba, chorshanba, juma 08:00 dagi kimyo yangiligi;
- yakshanba 08:00 haftalik test PDF va 20:00 javoblar.
Matnlarda doim `@kimyo_noldann` yoz — @biokimyoatm da u avtomatik o'sha kanal nomiga almashadi.
@biokimyoatm ning o'z postlari (biologiya va boshqalar) — REJA-BIOKIMYO.md.

## 🖼 Kun misoli (rasmli savol) — har kuni 12:01

- Dushanba, chorshanba, juma, yakshanba — 🧪 kimyo: `"kanallar": ["@kimyo_noldann", "@biokimyoatm"]`, fayl `SANAT1201-kun-misoli.json` (kimyo haftalik vazifasi tayyorlaydi).
- Seshanba, payshanba, shanba — 🧬 biologiya: `"kanallar": ["@biokimyoatm"]`, fayl `SANAT1201-bio-kun-misoli.json` (biokimyo haftalik vazifasi tayyorlaydi).
- `"tur": "rasm"`, `"fayl": "navbat/fayllar/kun-misoli-SANA.png"`, izoh (caption) ≤ 1024 belgi: "🖼 <b>Kun misoli</b> · fan", savol (a/b bandli bo'lishi mumkin), 4 variant, javob va yechim `<tg-spoiler>` ichida, "💡 Usul".
- Rasmni o'zing chiz: SVG → PNG, `scripts/rasmlar.py` yordamchilari (ramka, raqam, orbitallar, saqla). Internetdan rasm olma. Raqamli ko'rsatkichlar qisqa va kesishmasin. PNG ni ochib ko'rib tekshir.
- Mavzu — o'sha haftaning mavzusi. Namuna: 2026-12-09 … 2026-12-13 dagi kun-misoli fayllari va scripts/rasmlar.py.
