# Test boti (@kimyo_noldann + @biokimyoatm)

Kanallar boti endi shaxsiy chatda ham ishlaydi. Birinchi 5 ta savol obunasiz, keyin obuna so'raladi.

## Botda nima bor
| Bo'lim | Nima qiladi |
|---|---|
| ✅ Obuna tekshiruvi | Birinchi 5 ta javob (`BEPUL`, KV `b:<uid>`) obunasiz. Keyin @kimyo_noldann va Instagram obunasi so'raladi, tekshirilgach foydalanuvchi to'xtagan joyidan davom etadi (`kd:<uid>`). Vaqtli imtihon, material va sertifikat uchun obuna darhol kerak. Instagram obunasini tekshirib bo'lmaydi, tugma bosilgani hisoblanadi. |
| 🧭 Menyu | Bugungi test, Mavzu bo'yicha (ichida zaif mavzulardan adaptiv test), Imtihon (milliy variantlar + haftalik testlar), Natijalarim (daraja, sertifikatlar), Reyting, Yana (eslatma, materiallar, o'quvchilar natijalari). Buyruqlar: /test /mavzu /imtihon /natija /reyting. |
| 🔗 Havolalar | `?start=k-JOY` (kanaldan), `d-JOY` (do'stidan, «Do'stimni sinayman» tugmasi); JOY: `kun`, `oyin`, `hafta`, `imtihon`, `menyu`, `m1`–`m58`. |
| ☀️ Ertalabki test | Hamma foydalanuvchiga har kuni 08:00 da "Bugungi 10 ta savol tayyor" xabari (2027-01-02 dan). O'chirganlarga (KV `tongoff`) va bugungi testni yechganlarga bormaydi. |
| 📣 Ommaviy xabar | `bot/ommaviy.json` (`id`, `muddat`, `rasm`, `matn`): har bir foydalanuvchiga bir marta. Yangi xabar uchun yangi `id`. |
| 🔔 Eslatma | Faqat o'zi yoqqanlarga har kuni 18:00 da, o'sha kungi testni yechmagan bo'lsa (KV `es`). |
| 💡 Qoidalar | Mavzu testi va kunlik testda javobdan keyin mavzu/bo'lim qoidasi chiqadi: `kitob/qoidalar.txt` (`26.A` — bo'lim, `26.*` — mavzu). Bu har savolning alohida yechimi emas. |
| 🎯 Adaptiv test | 30 ta savol, har bir o'quvchiga uning natijalariga qarab tuziladi ("Adaptiv kimyo testlari" ilovasidagi algoritm): qiynalgan mavzulardan ko'proq, yaxshi bilganlaridan kamroq savol; zaif mavzuda 1-daraja, o'rtada 2-, yaxshisida 3-daraja. Birinchi test diagnostik. Bo'lim (umumiy / anorganik / organik / masalalar / hammasi) yoki bitta mavzu tanlanadi. Yechilgan savollar qaytarilmaydi. "📊 Mening darajam" — mavzular bo'yicha 🔴🟡🟢. Savollar: `kitob/testlar-2-qism.json` (58 mavzu, 5941 savol). Reytingga kirmaydi (har kimda savollar har xil). |
| 🏛 Milliy sertifikat testlari | 16 variant (2023–2026) va V-02, har biri **43 savollik yaxlit test**: avval 1–40 (100 daqiqa), keyin 41, 42, 43 — yozma ish (80 daqiqa), rasmiy imtihondagidek jami 180 daqiqa. 1–35-savollar `kitob/milliy-sertifikat-kimyo.json` dan (rasmli/jadvallilari `kitob/milliy-pdf/` dagi PDF, `protect_content`), 36–43 `kitob/ochiq-yozma.json` dan (`variantlar`, manba — Nekov va Jurayev diagnostik testlari; o'sha imtihonda tushgan emas, botda shunday yozilgan). Imtihon rejimi: qolgan vaqt ko'rinadi, ⬅️ ➡️ va 🔢 jadval bilan istagan savolga o'tiladi, javobni o'zgartirish mumkin, to'g'ri javob ko'rsatilmaydi. Ochiq savolga son yoziladi (0,5% farq mumkin). 10 daqiqa qolganda ogohlantiradi, vaqt tugasa o'zi yakunlaydi (`poll.mjs` → `worker.vaqt`). Tugagach: javoblar varaqasi, har savolning javobi va to'liq yechimi, yozma ishda o'quvchi o'zini baholaydi. Reyting va sertifikatga kirmaydi. |
| 📚 Mavzu bo'yicha test | O'quvchi 58 mavzudan birini va savollar sonini (10/20/30) tanlaydi, bot shu mavzudan test tuzadi (`kitob/testlar-2-qism.json`, adaptiv test banki). Savollar qaytarilmaydi, natija adaptiv darajaga ham qo'shiladi. |
| 👥 Guruh testi | O'qituvchi havolani o'zi guruhga tashlaydi: `t.me/yosh_kimyogar_bot?start=gr-<nom>`, savollar `testlar/guruh/<nom>.json` dan (`nomi`, `mavzu`, `savollar`: `savol`, `variantlar`, `togri`, `izoh`, `par`). Menyuda ko'rinmaydi. O'quvchi ism-familiyasini yozadi, yechimlar yakunlagach ochiladi. Istagancha qayta ishlaydi: jadvalda oxirgi natijasi va necha marta ishlagani ("2 marta") turadi. Adminga har natijada yangilanadigan jadval boradi, `/natija` — oxirgi guruh testi jadvali. Reyting va sertifikatga kirmaydi. |
| 🎮 O‘yinlar | 20 ta kimyo o‘yini, HTML sahifa bo‘lib Telegram ichida ochiladi. Manba: `oyinlar/manba.html` (o‘yinlar va ko‘rinish) va `oyinlar/savollar.json` (savollar). O‘zgartirgach: `python3 scripts/oyin_tekshir.py && python3 scripts/oyin_yasa.py`, yig‘ilgan `oyinlar/index.html` ham push qilinadi. Sahifa GitHub Pages'da (`.github/workflows/oyinlar.yml`). `bot/src/index.js` dagi `OYIN_OCHIQ = false` bo‘lsa, bo‘limni faqat admin ko‘radi. Rekordlar o‘quvchining telefonida saqlanadi, haftalik reytingga kirmaydi. |
| 📝 Kunlik test | Har kuni 10 ta savol (4 oson, 4 o'rta, 2 qiyin), hamma uchun bir xil. 2026-12-29 dan `kitob/testlar-2-qism.json` dan ketma-ket olinadi, 2027-10-23 gacha takrorlanmaydi. |
| 📚 Haftalik testlar | `testlar/*.json` dan olinadi. Test fayl nomidagi sanada soat 20:00 dan ochiladi. |
| 🏆 Reyting | Haftalik reyting, unga faqat birinchi urinish kiradi. Yakshanba 19:00 da top-10 @kimyo_noldann'ga e'lon qilinadi va @biokimyoatm'ga forward qilinadi. |
| 🎓 Sertifikat | Haftalik testdan 80%+ natija olganlarga ism-familiyasi yozilgan PDF sertifikat beriladi. |
| 🎬 Milliy sertifikat Kimyo Ziyo va yechimlari | **Faqat admin (Najmiddin) ko'radi**, o'quvchilar menyusida yo'q, eski tugma bosilsa ham ochilmaydi. Bosh menyudagi alohida tugma: variantlar ro'yxati → variant bosilsa, hamma savolning video yechimi tartib bilan yuboriladi. Ro'yxat: `bot/yechimlar.json`, videolar: `kitob/yechimlar/<variant>/<savol>.mp4` (50 MB gacha). Yangi savol yoki variant qo'shish uchun shu ikkisiga qo'shib push qilinadi. |
| 🎁 Materiallar | Kanalga chiqqan PDF qo'llanmalar, bosilganda darhol yuboriladi. |
| 🏅 Sertifikat natijalari | O'quvchilarning @biokimyoatm'ga tashlangan milliy sertifikat natijalari, yillar va bo'limlar bo'yicha. Bot ularni kanaldan nusxa qilib yuboradi. Ro'yxat: `bot/sertifikatlar.json` (post raqamlari). |
| /stat | Faqat admin uchun: jami foydalanuvchilar, bugun va 7 kunda yangi, foydalangan, tugatilgan testlar, qayerdan kelgani, eslatma yoqqanlar. |

## Hozir qanday ishlaydi (Cloudflare'siz)
Bot GitHub Actions'da ishlaydi: `.github/workflows/bot-github.yml` → `bot/poll.mjs`. U ~5,5 soat ishlaydi va o'zi keyingi ishni boshlaydi; repo yangilansa yangi ma'lumot bilan qayta turadi. Foydalanuvchilar ma'lumoti actions/cache'da saqlanadi. Tasdiqlash tugmalari (`scripts/korik.py`) ham shu yerda qayta ishlanadi. Pastdagi Cloudflare sozlansa, webhook o'rnatiladi va GitHub'dagi ish o'zi to'xtaydi.

## Bir martalik sozlash (5 daqiqa, ixtiyoriy — Cloudflare)
1. https://dash.cloudflare.com/sign-up sahifasida bepul akkaunt oching.
2. **My Profile → API Tokens → Create Token** bo'limida **"Edit Cloudflare Workers"** shablonini tanlang. **Account Resources** va **Zone Resources** uchun *All accounts* va *All zones* ni belgilang, so'ng **Create Token** ni bosib, tokenni nusxalang.
3. GitHub'da repo'ni oching: **Settings → Secrets and variables → Actions → New repository secret**.
   - Name: `CLOUDFLARE_API_TOKEN`, Secret: nusxalangan token.
   - Ixtiyoriy: `ADMIN_ID` — Telegram ID'ingiz (uni @userinfobot'dan bilasiz).
4. **Actions → "Test botini joylash (Cloudflare)" → Run workflow** ni bosing.

Qolganini workflow o'zi bajaradi: KV xotirasini yaratadi, botni joylaydi, webhook'ni ulaydi. Bot esa kanallarga post yuboradigan o'sha bot bo'lib qoladi.

## Yangilash
- Yangi haftalik test qo'shish uchun uni `testlar/` ga qo'ying, bot o'zi qayta joylanadi.
- Har kuni 08:30 da savollar banki va materiallar avtomatik yangilanadi.
- Lokal sinov: `cd bot && npm i && python3 build.py && npx wrangler dev`. `.dev.vars` faylida `BOT_TOKEN`, `WEBHOOK_SECRET` va `TG_API` bo'lishi kerak.
