# Test boti (@kimyo_noldann + @biokimyoatm)

Kanallar boti endi shaxsiy chatda ham ishlaydi. Undan faqat ikkala kanalga obuna bo'lganlar foydalana oladi.

## Botda nima bor
| Bo'lim | Nima qiladi |
|---|---|
| ✅ Obuna tekshiruvi | @biokimyoatm va @kimyo_noldann'ga obuna bo'lmaguncha bot ochilmaydi. Kanaldan chiqib ketgan foydalanuvchi uchun bot yana yopiladi. |
| 🎯 Adaptiv test | 30 ta savol, har bir o'quvchiga uning natijalariga qarab tuziladi ("Adaptiv kimyo testlari" ilovasidagi algoritm): qiynalgan mavzulardan ko'proq, yaxshi bilganlaridan kamroq savol; zaif mavzuda 1-daraja, o'rtada 2-, yaxshisida 3-daraja. Birinchi test diagnostik. Bo'lim (umumiy / anorganik / organik / masalalar / hammasi) yoki bitta mavzu tanlanadi. Yechilgan savollar qaytarilmaydi. "📊 Mening darajam" — mavzular bo'yicha 🔴🟡🟢. Savollar: `kitob/testlar-2-qism.json` (58 mavzu, 5941 savol). Reytingga kirmaydi (har kimda savollar har xil). |
| 🏛 Milliy sertifikat savollari | 2023–2026 yillarda imtihonda tushgan original kimyo savollari: 16 variant, 560 ta yopiq test (`kitob/milliy-sertifikat-kimyo.json`). Matnli savollar matn bo'lib, rasmli/jadvalli/moslashtirish savollari `kitob/milliy-pdf/` dagi PDF bo'lib chiqadi (`protect_content`). Yil → variant → har savol alohida xabar: o'quvchi javobni belgilaydi, natija (✅/❌, to'g'ri javob) alohida xabarda keladi, "🔑 Javob va yechim" tugmasi kalit va to'liq yechimni yana alohida xabar qilib yuboradi (savoldan oldin ham, keyin ham). Oxirida javoblar varaqasi. Har savolda `javob` (kalit) va `yechim` maydonlari bor (555 ta kalit, 560 ta yechim). To'plamda yo'q bo'lgan 6 ta savol (15-mart I 14–16, 22-fevral I 33–35) Nekov & Jurayev diagnostik testlaridan olingan va savol matnida belgilangan. Ochiq (36–40) va yozma (41–43) savollari bazada yo‘q. Reyting va sertifikatga kirmaydi. |
| ✍️ Ochiq va yozma savollar | 36–43-savollar. Ochiq savolda o'quvchi javobni son qilib yozadi, bot tekshiradi (0,5% farq mumkin); yozma ishda to'liq yechim va baholash mezoni ko'rsatiladi, o'quvchi o'zini baholaydi. Haftalik testlarniki `testlar/*.json` dagi `ochiq` va `yozma` dan o'zi olinadi (o'sha kuni 20:00 da ochiladi), boshqa to'plamlar `kitob/ochiq-yozma.json` da. Ochiq savolning `javob` maydonida kalit son `<b>...</b>` ichida bo'lishi shart. Reytingga kirmaydi. |
| 📝 Kunlik test | Har kuni 10 ta savol, hamma uchun bir xil. Savollar kanalga chiqqan testlardan olinadi. |
| 📚 Haftalik testlar | `testlar/*.json` dan olinadi. Test fayl nomidagi sanada soat 20:00 dan ochiladi. |
| 🏆 Reyting | Haftalik reyting, unga faqat birinchi urinish kiradi. Yakshanba 19:00 da top-10 @kimyo_noldann'ga e'lon qilinadi va @biokimyoatm'ga forward qilinadi. |
| 🎓 Sertifikat | Haftalik testdan 80%+ natija olganlarga ism-familiyasi yozilgan PDF sertifikat beriladi. |
| 🎁 Materiallar | Kanalga chiqqan PDF qo'llanmalar, bosilganda darhol yuboriladi. |
| 🏅 Sertifikat natijalari | O'quvchilarning @biokimyoatm'ga tashlangan milliy sertifikat natijalari, yillar va bo'limlar bo'yicha. Bot ularni kanaldan nusxa qilib yuboradi. Ro'yxat: `bot/sertifikatlar.json` (post raqamlari). |
| /stat | Faqat admin uchun: foydalanuvchilar soni. Ishlashi uchun GitHub'ga `ADMIN_ID` secret'ini qo'shish kerak. |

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
