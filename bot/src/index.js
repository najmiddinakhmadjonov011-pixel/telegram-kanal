// @kimyo_noldann test boti (Cloudflare Worker). @biokimyoatm 2026-12-17 dan to'xtatilgan.
// Faqat @kimyo_noldann ga (va Instagram) obuna bo'lganlar foydalanadi: test, reyting, sertifikat, materiallar.
import DATA from "./data.json";
import { sertifikatPDF } from "./sertifikat.js";

// @biokimyoatm to'xtatilgan (Najmiddin, 2026-12-17: "uzib qo'y hammayoqdan"): obuna talab qilinmaydi va eslatilmaydi.
const KANALLAR = ["@kimyo_noldann"];
// Instagram obunasini bot tekshira olmaydi: foydalanuvchi "📸 Instagram" tugmasini bosib, sahifani ochgan bo'lishi kerak.
const INSTAGRAM = "akhmadjonov_najmiddin";
const KUNLIK_SONI = 10;
const SERT_FOIZ = 80;
const HARFLAR = ["A", "B", "C", "D", "E", "F"];
const SESS_TTL = 6 * 3600; // 30–32 savollik testlar uchun yetarli vaqt

// ---------- yordamchilar ----------
function tg(env, method, body) {
  const base = env.TG_API || "https://api.telegram.org";
  return fetch(`${base}/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => r.json());
}

function esc(t) {
  return String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Toshkent vaqti (UTC+5)
function tashkent(d = new Date()) {
  return new Date(d.getTime() + 5 * 3600 * 1000);
}
function bugun() {
  return tashkent().toISOString().slice(0, 10);
}
function haftaKaliti(d = new Date()) {
  const t = tashkent(d);
  const x = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
  const kun = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - kun);
  const yil = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  const hafta = Math.ceil(((x - yil) / 86400000 + 1) / 7);
  return `${x.getUTCFullYear()}-W${String(hafta).padStart(2, "0")}`;
}

async function kvGet(env, k) {
  const v = await env.KV.get(k);
  return v ? JSON.parse(v) : null;
}
async function kvPut(env, k, v, ttl) {
  await env.KV.put(k, JSON.stringify(v), ttl ? { expirationTtl: ttl } : undefined);
}

function ochiqTestlar() {
  const hozir = Date.now();
  return DATA.testlar.filter((t) => new Date(t.ochilish).getTime() <= hozir);
}

// Kunlik test: har kuni hamma uchun bir xil 10 ta savol (sanadan seed)
function kunlikTest(sana = bugun()) {
  let seed = [...sana].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
  const idx = DATA.bank.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return {
    id: `kun-${sana}`,
    nomi: `📝 Kunlik test · ${sana.slice(8, 10)}.${sana.slice(5, 7)}`,
    mavzu: "Kanalda chiqqan testlardan aralash",
    kunlik: true,
    savollar: idx.slice(0, Math.min(KUNLIK_SONI, idx.length)).map((i) => DATA.bank[i]),
  };
}

const MILLIY = () => DATA.milliy || [];

function testTop(id) {
  if (id.startsWith("kun-")) return kunlikTest(id.slice(4));
  if (id.startsWith("ms")) return MILLIY().find((t) => t.id === id);
  return ochiqTestlar().find((t) => t.id === id);
}

// ---------- obuna tekshiruvi ----------
async function obunami(env, uid, majburiy = false) {
  if (env.ADMIN_ID && String(uid) === String(env.ADMIN_ID)) return [];
  const kesh = `a:${uid}`;
  if (!majburiy && (await env.KV.get(kesh)) === "1") return [];
  const yoq = [];
  if (!(await env.KV.get(`ig:${uid}`))) yoq.push("instagram");
  for (const k of KANALLAR) {
    const r = await tg(env, "getChatMember", { chat_id: k, user_id: uid });
    const st = r.ok ? r.result.status : "left";
    const ok = ["creator", "administrator", "member"].includes(st) || (st === "restricted" && r.result.is_member);
    if (!ok) yoq.push(k);
  }
  if (!yoq.length) await env.KV.put(kesh, "1", { expirationTtl: 1800 });
  return yoq;
}

// Har doim ikkala obuna ko'rsatiladi: bajarilgani ✅, qolgani ➕
const OBUNALAR = [
  { k: "@kimyo_noldann", nomi: "🧪 Kimyo Axmadjonov — @kimyo_noldann", url: "https://t.me/kimyo_noldann" },
  { k: "instagram", nomi: `📸 Instagram — @${INSTAGRAM}` },
];
function obunaXabari(yoq) {
  return {
    text:
      "👋 <b>Assalomu alaykum!</b>\n\nBotdan foydalanish uchun quyidagi <b>2 ta</b> sahifaga obuna bo‘ling, so‘ng <b>✅ Tekshirish</b> tugmasini bosing:\n\n" +
      OBUNALAR.map((o, n) => `${yoq.includes(o.k) ? "❌" : "✅"} ${n + 1}. ${o.nomi}`).join("\n"),
    reply_markup: {
      inline_keyboard: [
        ...OBUNALAR.map((o) => [
          o.k === "instagram"
            ? { text: `${yoq.includes(o.k) ? "➕" : "✅"} ${o.nomi}`, callback_data: "ig" }
            : { text: `${yoq.includes(o.k) ? "➕" : "✅"} ${o.nomi}`, url: o.url },
        ]),
        [{ text: "✅ Tekshirish", callback_data: "chk" }],
      ],
    },
  };
}

// ---------- menyu ----------
function menyu(ism) {
  return {
    text:
      `🧪🧬 <b>${esc(ism)}, xush kelibsiz!</b>\n\n` +
      "🎯 <b>Adaptiv test</b> — savollar sizning natijalaringizga moslab tuziladi\n" +
      "📝 <b>Kunlik test</b> — har kuni yangi 10 ta savol\n" +
      "📚 <b>Haftalik testlar</b> — sertifikat formatida\n" +
      "🏆 <b>Reyting</b> — haftaning eng yaxshilari\n" +
      "🎓 <b>Sertifikat</b> — testdan " + SERT_FOIZ + "% va undan yuqori natija uchun\n" +
      "🎁 <b>Materiallar</b> — bepul qo‘llanmalar\n" +
      "🏅 <b>Sertifikat natijalari</b> — o‘quvchilarimiz natijalari, yillar bo‘yicha\n" +
      "✍️ <b>Ochiq va yozma savollar</b> — javobni o‘zingiz yozasiz (36–43-savollar)\n" +
      "🏛 <b>Milliy sertifikat savollari</b> — 2023–2026 imtihonlarida tushgan original savollar",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🎯 Adaptiv test (sizga moslashadi)", callback_data: "ad" }],
        [{ text: "🏛 Milliy sertifikat savollari (2023–2026)", callback_data: "ms" }],
        [{ text: "✍️ Ochiq va yozma savollar", callback_data: "oy" }],
        [{ text: "📝 Kunlik test", callback_data: "kun" }, { text: "📚 Haftalik testlar", callback_data: "hft" }],
        [{ text: "🏆 Reyting", callback_data: "rey" }, { text: "👤 Natijalarim", callback_data: "nat" }],
        [{ text: "🎓 Sertifikat", callback_data: "srt" }, { text: "🎁 Materiallar", callback_data: "mat" }],
        [{ text: "🏅 Sertifikat natijalari (yillar bo‘yicha)", callback_data: "sn" }],
      ],
    },
  };
}
const ORQAGA = [{ text: "⬅️ Menyu", callback_data: "men" }];

async function foydalanuvchi(env, from) {
  let u = await kvGet(env, `u:${from.id}`);
  if (!u) {
    u = { ism: from.first_name || "Do‘st", user: from.username || "", qoshilgan: bugun(), natijalar: {} };
    await kvPut(env, `u:${from.id}`, u);
    const st = (await kvGet(env, "stat")) || { jami: 0 };
    st.jami++;
    await kvPut(env, "stat", st);
  } else if (from.first_name && u.ism !== from.first_name) {
    u.ism = from.first_name;
    await kvPut(env, `u:${from.id}`, u);
  }
  return u;
}

// ---------- test ----------
function savolMatni(test, i, sess) {
  const q = test.savollar[i];
  if (q.pdf) {
    // rasmli/jadvalli savol PDF bo'lib keladi; protect_content tufayli uni ulashib yoki saqlab bo'lmaydi
    return {
      document: q.pdf,
      text:
        `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${test.savollar.length}\n` +
        (q.teg ? `<i>${esc(q.teg)}</i>\n` : "") + (q.s ? `\n${esc(q.s)}\n` : "") +
        "\n📄 Savol PDF faylda — ochib ko‘ring va javobni tanlang:",
      reply_markup: { inline_keyboard: savolTugmalari(test, i) },
    };
  }
  return {
    text:
      `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${test.savollar.length}` + (test.milliy ? "" : ` · ✅ ${sess.togri}`) + "\n\n" +
      (q.teg ? `<i>${esc(q.teg)}</i>\n` : "") +
      `<b>${esc(q.s)}</b>\n\n` +
      q.v.map((v, k) => `${HARFLAR[k]}) ${esc(v)}`).join("\n"),
    reply_markup: { inline_keyboard: savolTugmalari(test, i) },
  };
}

function savolTugmalari(test, i) {
  const q = test.savollar[i];
  const kb = [q.v.map((_, k) => ({ text: HARFLAR[k], callback_data: `j:${i}:${k}` }))];
  if (test.milliy && (q.t >= 0 || q.y)) kb.push([{ text: "🔑 Javob va yechim", callback_data: `my:${i}` }]);
  kb.push([{ text: "⏹ To‘xtatish", callback_data: "stop" }]);
  return kb;
}

async function testBoshla(env, chat, msgId, uid, testId) {
  const test = testTop(testId);
  if (!test || !test.savollar.length) return edit(env, chat, msgId, { text: "Bu test hozircha mavjud emas.", reply_markup: { inline_keyboard: [ORQAGA] } });
  const sess = { test: testId, i: 0, togri: 0, xato: [], jv: [] };
  await kvPut(env, `s:${uid}`, sess, SESS_TTL);
  return edit(env, chat, msgId, savolMatni(test, 0, sess));
}

async function javob(env, chat, msgId, uid, i, k, cbId) {
  const sess = await kvGet(env, `s:${uid}`);
  if (!sess || sess.i !== i) return tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: "Bu savol eskirgan" });
  const test = sessTest(sess);
  const q = test.savollar[i];
  if (test.milliy) return milliyJavob(env, chat, msgId, uid, sess, test, i, k, cbId);
  const ok = k === q.t;
  if (ok) sess.togri++;
  else sess.xato.push(i + 1);
  if (sess.ad) sess.ad.j[i] = ok ? 1 : 0;
  sess.i++;
  await kvPut(env, `s:${uid}`, sess, SESS_TTL);
  tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: ok ? "✅ To‘g‘ri!" : `❌ To‘g‘ri javob: ${HARFLAR[q.t]}` });
  const izoh =
    (ok ? "✅ <b>To‘g‘ri!</b>" : `❌ <b>Noto‘g‘ri.</b> To‘g‘ri javob: <b>${HARFLAR[q.t]}) ${esc(q.v[q.t])}</b>`) +
    (q.i ? `\n💡 ${esc(q.i)}` : "");
  const oxirgi = sess.i >= test.savollar.length;
  return edit(env, chat, msgId, {
    text:
      `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${test.savollar.length}\n\n` +
      (q.teg ? `<i>${esc(q.teg)}</i>\n` : "") +
      `<b>${esc(q.s)}</b>\n\n` +
      q.v.map((v, n) => `${HARFLAR[n]}) ${esc(v)}`).join("\n") + `\n\n${izoh}`,
    reply_markup: { inline_keyboard: [[{ text: oxirgi ? "🏁 Natijani ko‘rish" : "Keyingi ➡️", callback_data: oxirgi ? "fin" : "nxt" }]] },
  });
}

async function keyingi(env, chat, msgId, uid) {
  const sess = await kvGet(env, `s:${uid}`);
  if (!sess) return menyuniKorsat(env, chat, msgId, uid);
  return edit(env, chat, msgId, savolMatni(sessTest(sess), sess.i, sess));
}

async function yakunla(env, chat, msgId, from) {
  const uid = from.id;
  const sess = await kvGet(env, `s:${uid}`);
  if (!sess) return menyuniKorsat(env, chat, msgId, uid);
  if (sess.ad) return adYakunla(env, chat, msgId, uid, sess);
  const test = testTop(sess.test);
  if (!test) return menyuniKorsat(env, chat, msgId, uid);
  if (test.milliy) return milliyYakunla(env, chat, msgId, uid, sess, test);
  const jami = test.savollar.length;
  const foiz = Math.round((sess.togri / jami) * 100);
  const u = await foydalanuvchi(env, from);
  const birinchi = !u.natijalar[test.id];
  const oldingi = u.natijalar[test.id];
  if (!oldingi || sess.togri > oldingi.ball) u.natijalar[test.id] = { ball: sess.togri, jami, foiz, sana: bugun(), nomi: test.nomi };
  await kvPut(env, `u:${uid}`, u);
  await env.KV.delete(`s:${uid}`);

  // Reytingga faqat birinchi urinish kiradi
  if (birinchi) {
    const hk = `r:${haftaKaliti()}`;
    const r = (await kvGet(env, hk)) || {};
    const e = r[uid] || { ism: u.ism, ball: 0, test: 0 };
    e.ism = u.ism;
    e.ball += sess.togri;
    e.test += 1;
    r[uid] = e;
    await kvPut(env, hk, r, 60 * 86400);
  }

  const baho = foiz >= 90 ? "🏆 A’lo!" : foiz >= SERT_FOIZ ? "🔥 Juda yaxshi!" : foiz >= 60 ? "👍 Yaxshi" : "📖 Yana mashq qiling";
  const tugmalar = [];
  if (!test.kunlik && foiz >= SERT_FOIZ) tugmalar.push([{ text: "🎓 Sertifikat olish", callback_data: `c:${test.id}` }]);
  if (oyTop(test.id)) tugmalar.push([{ text: "✍️ Davomi: ochiq va yozma savollar", callback_data: `oyb:${test.id}` }]);
  tugmalar.push([{ text: "🔁 Qayta yechish", callback_data: `t:${test.id}` }], ORQAGA);
  return edit(env, chat, msgId, {
    text:
      `🏁 <b>${esc(test.nomi)}</b>\n\n` +
      `Natija: <b>${sess.togri}/${jami}</b> (${foiz}%) — ${baho}\n` +
      (sess.xato.length ? `Xato savollar: ${sess.xato.join(", ")}\n` : "Birorta ham xato yo‘q! 💯\n") +
      (birinchi ? "\n🏆 Ballaringiz haftalik reytingga qo‘shildi." : "\nℹ️ Reytingga faqat birinchi urinish kiradi.") +
      (!test.kunlik && foiz < SERT_FOIZ ? `\n🎓 Sertifikat uchun kamida ${SERT_FOIZ}% kerak.` : ""),
    reply_markup: { inline_keyboard: tugmalar },
  });
}

// ---------- milliy sertifikat savollari ----------
// Har savol alohida xabar. O'quvchi javobni belgilaydi — savol xabari o'zgarmaydi, natija (✅/❌ va to'g'ri javob)
// alohida xabarda chiqadi. "🔑 Javob va yechim" tugmasi kalit va to'liq yechimni yana alohida xabar qilib yuboradi.
// Oxirida javoblar varaqasi. Reyting va sertifikatga kirmaydi.
async function milliyJavob(env, chat, msgId, uid, sess, test, i, k, cbId) {
  (sess.jv = sess.jv || [])[i] = k;
  const q = test.savollar[i];
  if (q.t >= 0) { if (k === q.t) sess.togri++; else sess.xato.push(i + 1); }
  sess.i++;
  await kvPut(env, `s:${uid}`, sess, SESS_TTL);
  const ok = q.t >= 0 ? k === q.t : null;
  tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: ok === null ? `Belgilandi: ${HARFLAR[k]}` : ok ? "✅ To‘g‘ri!" : `❌ To‘g‘ri javob: ${HARFLAR[q.t]}` });
  // savol xabari o'z holicha qoladi, faqat tugmalari olinadi
  await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: msgId, reply_markup: { inline_keyboard: [] } });
  const oxirgi = sess.i >= test.savollar.length;
  const natija =
    `${esc(q.teg || `${i + 1}-savol`)} — siz belgiladingiz: <b>${HARFLAR[k]}</b>\n` +
    (ok === null ? "ℹ️ Bu savolning kaliti yo‘q." : ok ? "✅ <b>To‘g‘ri!</b>" :
      `❌ <b>Noto‘g‘ri.</b> To‘g‘ri javob: <b>${HARFLAR[q.t]}</b>` + (q.pdf ? "" : `) ${esc(q.v[q.t])}`));
  const kb = [];
  if (q.t >= 0 || q.y) kb.push([{ text: "🔑 Javob va yechim", callback_data: `my:${i}` }]);
  kb.push([{ text: oxirgi ? "🏁 Javoblar varaqasi" : "Keyingi savol ➡️", callback_data: oxirgi ? "fin" : "nxt" }]);
  return tg(env, "sendMessage", { chat_id: chat, text: natija, parse_mode: "HTML", reply_markup: { inline_keyboard: kb } });
}

// Kalit va to'liq yechim — alohida xabar (savol va natija xabarlari o'zgarmaydi)
async function milliyYechim(env, chat, uid, i, cbId) {
  const sess = await kvGet(env, `s:${uid}`);
  const test = sess && sessTest(sess);
  const q = test?.milliy && test.savollar[i];
  if (!q || i > sess.i) return tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: "Bu savol eskirgan" });
  tg(env, "answerCallbackQuery", { callback_query_id: cbId });
  const kalit = q.t >= 0 ? `<b>${HARFLAR[q.t]}</b>` + (q.pdf ? "" : `) ${esc(q.v[q.t])}`) : "kalit yo‘q";
  let y = q.y || "Yechim hozircha qo‘shilmagan.";
  if (y.length > 3500) y = y.slice(0, 3500) + "…";
  return tg(env, "sendMessage", {
    chat_id: chat, parse_mode: "HTML", protect_content: true,
    text: `🔑 <b>${esc(test.qisqa)} · ${esc(q.teg || `${i + 1}-savol`)}</b>\nJavob: ${kalit}\n\n📖 <b>Yechim</b>\n${esc(y)}`,
  });
}

async function milliyYakunla(env, chat, msgId, uid, sess, test) {
  await env.KV.delete(`s:${uid}`);
  const qs = test.savollar;
  const kalitli = qs.map((q, n) => n).filter((n) => qs[n].t >= 0 && sess.jv?.[n] != null);
  const varaq = [];
  for (let n = 0; n < qs.length; n += 5) {
    varaq.push(qs.slice(n, n + 5).map((q, m) => {
      const x = n + m, j = sess.jv?.[x];
      const belgi = j == null ? "—" : HARFLAR[j] + (q.t >= 0 ? (j === q.t ? "✅" : "❌") : "");
      return `${q.teg.split("-")[0]}.${belgi}`;
    }).join("  "));
  }
  const togri = kalitli.filter((n) => sess.jv[n] === qs[n].t).length;
  return edit(env, chat, msgId, {
    text:
      `🏁 <b>${esc(test.nomi)}</b>\n\n📋 <b>Javoblar varaqangiz</b>\n<code>${varaq.join("\n")}</code>\n\n` +
      (kalitli.length
        ? `Kaliti bor ${kalitli.length} ta savoldan to‘g‘risi: <b>${togri}</b>\n`
        : "ℹ️ Javoblarni o‘zingiz yoki ustozingiz bilan tekshiring.\n") +
      "\n👉 @kimyo_noldann — har kuni yangi testlar",
    reply_markup: { inline_keyboard: [
      [{ text: "🔁 Qayta yechish", callback_data: `t:${test.id}` }],
      [{ text: "🏛 Boshqa variant", callback_data: `msy:${test.yil}` }],
      ORQAGA] },
  });
}

async function milliyBolim(env, chat, msgId) {
  const yillar = [...new Set(MILLIY().map((t) => t.yil))].sort((a, b) => b - a);
  const jami = MILLIY().reduce((a, t) => a + t.savollar.length, 0);
  return edit(env, chat, msgId, {
    text:
      "🏛 <b>Milliy sertifikat savollari</b>\n\n" +
      `2023–2026 yillarda imtihonda tushgan original kimyo savollari: <b>${MILLIY().length} ta variant, ${jami} ta test</b>.\n\n` +
      "Har savol alohida chiqadi: javobni belgilaysiz, natija alohida keladi, 🔑 tugmasi bilan esa to‘g‘ri javob va to‘liq yechimni alohida ko‘rasiz. Oxirida — javoblar varaqasi.\nYilni tanlang:",
    reply_markup: { inline_keyboard: [
      ...yillar.map((y) => [{ text: `📅 ${y}-yil (${MILLIY().filter((t) => t.yil === y).length} ta variant)`, callback_data: `msy:${y}` }]),
      ORQAGA] },
  });
}

async function milliyYil(env, chat, msgId, yil) {
  const ts = MILLIY().filter((t) => t.yil === yil);
  return edit(env, chat, msgId, {
    text: `🏛 <b>${yil}-yil</b> — variantni tanlang:`,
    reply_markup: { inline_keyboard: [
      ...ts.map((t) => [{ text: `${t.qisqa} · ${t.savollar.length} ta`.slice(0, 60), callback_data: `msb:${t.id}` }]),
      [{ text: "⬅️ Yillar", callback_data: "ms" }, ...ORQAGA]] },
  });
}

async function milliyKirish(env, chat, msgId, id) {
  const t = MILLIY().find((x) => x.id === id);
  if (!t) return milliyBolim(env, chat, msgId);
  const ball = t.savollar.reduce((a, q) => a + (parseFloat((q.teg.split("· ")[1] || "").replace(",", ".")) || 0), 0);
  return edit(env, chat, msgId, {
    text:
      `${esc(t.nomi)}\n\n📝 Savollar: <b>${t.savollar.length} ta</b> (yopiq testlar)` +
      (ball ? `\n⚖️ Jami: <b>${Math.round(ball * 10) / 10} ball</b>` : "") +
      (t.savollar.some((q) => q.pdf) ? `\n📄 Rasmli va jadvalli savollar (${t.savollar.filter((q) => q.pdf).length} ta) PDF bo‘lib chiqadi.` : "") +
      "\n✍️ Bu variantning ochiq va yozma savollari hali yo‘q, mashq uchun menyudagi «Ochiq va yozma savollar» bo‘limiga kiring.\n🔑 Har savolning javobi va to‘liq yechimi alohida tugmada.\n\nTayyor bo‘lsangiz, boshlang!",
    reply_markup: { inline_keyboard: [[{ text: "▶️ Boshlash", callback_data: `t:${t.id}` }], [{ text: `⬅️ ${t.yil}-yil`, callback_data: `msy:${t.yil}` }, ...ORQAGA]] },
  });
}

// ---------- ochiq va yozma savollar ----------
// Ochiq savol (36–40): o'quvchi javobni son qilib yozadi, bot kalit bilan solishtiradi (0,5% yaxlitlash farqi mumkin).
// Yozma ish (41–43): o'quvchi daftarda yechadi, so'ng yechim va baholash mezonini ko'rib, o'zini baholaydi.
// Holat: oy:<uid> = { id, i, jv }, jv[i]: 2 — to'g'ri/yechdi, 1 — qisman, 0 — yecholmadi yoki yechimni ochdi.
// Reyting va sertifikatga kirmaydi.
const OY = () => (DATA.ochiq || []).filter((t) => new Date(t.ochilish).getTime() <= Date.now());
const oyTop = (id) => OY().find((t) => t.id === id);
const OY_BELGI = ["❌", "➖", "✅"];

// Matndagi sonlar: "1,4448·10²⁴", "1.4448*10^24", "89,6 l"; formuladagi indekslar (H2O, N₂) hisobga olinmaydi
function sonlar(matn) {
  const daraja = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const t = String(matn)
    .replace(/[₀-₉]/g, "")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^" + [...m].map((c) => (c === "⁻" ? "-" : daraja.indexOf(c))).join(""))
    .replace(/(\d),(?=\d)/g, "$1.")
    .replace(/[−–]/g, "-");
  const re = /(?<![\p{L}\d.^])(?<!\^-)(\d+(?:\.\d+)?)(?:\s*[·•*xх×]\s*10\s*\^?\s*(-?\d+)|[eE]\+?(-?\d+))?/gu;
  return [...t.matchAll(re)].map((m) => Number(m[1]) * 10 ** Number(m[2] ?? m[3] ?? 0));
}
const oyKalit = (q) => q.k.flatMap(sonlar);

async function oyBolim(env, chat, msgId) {
  const ts = OY().reverse();
  return edit(env, chat, msgId, {
    text:
      "✍️ <b>Ochiq va yozma savollar</b>\n\nMilliy sertifikatning variantsiz qismi:\n" +
      "▫️ <b>36–40, ochiq savollar</b> — javobni son qilib yozasiz, bot tekshiradi;\n" +
      "▫️ <b>41–43, yozma ish</b> — daftarda yechasiz, keyin to‘liq yechim bilan solishtirasiz.\n\n" +
      (ts.length ? "To‘plamni tanlang:\n" + ts.map((t) => `• <b>${esc(t.nomi)}</b> — ${esc(t.mavzu)}`).join("\n") : "Hozircha savollar yo‘q."),
    reply_markup: { inline_keyboard: [...ts.map((t) => [{ text: `${t.nomi} · ${t.savollar.length} ta`, callback_data: `oyb:${t.id}` }]), ORQAGA] },
  });
}

async function oyKorsat(env, chat, msgId, t, i) {
  const q = t.savollar[i];
  const n = q.tur === "o" ? oyKalit(q).length : 0;
  const yol = q.tur === "y"
    ? "📓 Daftarda to‘liq yeching, so‘ng yechim bilan solishtiring."
    : n > 1 ? `✏️ Javobingizni yozib yuboring: ${n} ta son, savoldagi tartibda, orasida bo‘sh joy bilan.`
      : "✏️ Javobingizni son qilib yozib yuboring.";
  return edit(env, chat, msgId, {
    text: `<b>${esc(t.nomi)}</b>\nSavol ${i + 1}/${t.savollar.length}\n<i>${esc(q.teg)}</i>\n\n${esc(q.s)}\n\n${yol}`,
    reply_markup: { inline_keyboard: [[{ text: "🔑 Javob va yechim", callback_data: `oyy:${i}` }], [{ text: "⏹ To‘xtatish", callback_data: "oys" }]] },
  });
}

async function oyBoshla(env, chat, msgId, uid, id) {
  const t = oyTop(id);
  if (!t) return oyBolim(env, chat, msgId);
  await env.KV.delete(`s:${uid}`);
  await kvPut(env, `oy:${uid}`, { id, i: 0, jv: [] }, SESS_TTL);
  return oyKorsat(env, chat, msgId, t, 0);
}

const oyKeyingi = (t, i) => ({ text: i + 1 < t.savollar.length ? "Keyingi savol ➡️" : "🏁 Natijani ko‘rish", callback_data: `oyn:${i}` });

// O'quvchi yozgan matn. Ochiq savol bo'lmasa false qaytaradi (oddiy menyu chiqadi).
async function oyMatn(env, chat, uid, text) {
  const sess = await kvGet(env, `oy:${uid}`);
  const t = sess && oyTop(sess.id);
  const q = t && t.savollar[sess.i];
  if (!q) return false;
  const i = sess.i;
  const yechim = { text: "🔑 Javob va yechim", callback_data: `oyy:${i}` };
  const xabar = async (matn, kb) => { await edit(env, chat, null, { text: matn, reply_markup: { inline_keyboard: kb } }); return true; };
  if (q.tur === "y") return xabar("📓 Yozma ishni bot tekshira olmaydi. Yechib bo‘lgach, yechim bilan solishtiring.", [[yechim]]);
  if (sess.jv[i] != null) return xabar("Bu savolga javob berilgan.", [[oyKeyingi(t, i)]]);
  const kalit = oyKalit(q);
  const a = sonlar(text);
  if (a.length !== kalit.length)
    return xabar(kalit.length > 1 ? `Javobda ${kalit.length} ta son bo‘lishi kerak, savoldagi tartibda. Qayta yozing.` : "Javobni bitta son qilib yozing, masalan: <b>4,48</b>", [[yechim]]);
  if (!kalit.every((k, n) => Math.abs(a[n] - k) <= Math.abs(k) * 0.005 + 1e-12))
    return xabar("❌ <b>Noto‘g‘ri.</b> Yana urinib ko‘ring yoki yechimni oching.", [[yechim]]);
  sess.jv[i] = 2;
  await kvPut(env, `oy:${uid}`, sess, SESS_TTL);
  return xabar("✅ <b>To‘g‘ri!</b>", [[yechim], [oyKeyingi(t, i)]]);
}

async function oyTugma(env, chat, mid, uid, d) {
  if (d === "oy") return oyBolim(env, chat, mid);
  if (d === "oys") { await env.KV.delete(`oy:${uid}`); return oyBolim(env, chat, mid); }
  const [tur, x, baho] = d.split(":");
  if (tur === "oyt") return oyBoshla(env, chat, mid, uid, x);
  if (tur === "oyb") {
    const t = oyTop(x);
    if (!t) return oyBolim(env, chat, mid);
    const soni = (k) => t.savollar.filter((q) => q.tur === k).length;
    return edit(env, chat, mid, {
      text: `✍️ <b>${esc(t.nomi)}</b>\n${esc(t.mavzu)}\n\nOchiq savollar: <b>${soni("o")} ta</b>\nYozma ish: <b>${soni("y")} ta</b>` +
        (t.manba ? `\n\n<i>Manba: ${esc(t.manba)}</i>` : "") + "\n\nReytingga kirmaydi. Daftar va kalkulyatorni tayyorlang!",
      reply_markup: { inline_keyboard: [[{ text: "▶️ Boshlash", callback_data: `oyt:${t.id}` }], [{ text: "⬅️ To‘plamlar", callback_data: "oy" }, ...ORQAGA]] },
    });
  }
  const sess = await kvGet(env, `oy:${uid}`);
  const t = sess && oyTop(sess.id);
  const i = Number(x);
  if (!t || i !== sess.i) return edit(env, chat, null, { text: "Bu savol eskirgan.", reply_markup: { inline_keyboard: [[{ text: "✍️ Ochiq va yozma savollar", callback_data: "oy" }], ORQAGA] } });
  const q = t.savollar[i];
  if (tur === "oyy") {
    if (q.tur === "o" && sess.jv[i] == null) { sess.jv[i] = 0; await kvPut(env, `oy:${uid}`, sess, SESS_TTL); }
    return edit(env, chat, null, {
      text: `🔑 <b>${esc(q.teg)}</b>\n\n` + (q.tur === "o" ? `Javob: <b>${esc(q.k.join("; "))}</b>\n\n` : "") + `📖 <b>Yechim</b>\n${esc(q.y)}` +
        (q.b ? `\n\n📏 <b>Baholash</b>\n${esc(q.b)}` : "") + (q.tur === "y" ? "\n\nO‘zingizni baholang:" : ""),
      reply_markup: { inline_keyboard: q.tur === "o" ? [[oyKeyingi(t, i)]] : [
        [{ text: "✅ Yechdim", callback_data: `oyn:${i}:2` }, { text: "➖ Qisman", callback_data: `oyn:${i}:1` }, { text: "❌ Yecholmadim", callback_data: `oyn:${i}:0` }]] },
    });
  }
  if (tur !== "oyn") return;
  if (baho != null) sess.jv[i] = Number(baho);
  sess.i++;
  // yechim va natija xabari suhbatda qoladi, faqat tugmalari olinadi
  await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: mid, reply_markup: { inline_keyboard: [] } });
  if (sess.i < t.savollar.length) {
    await kvPut(env, `oy:${uid}`, sess, SESS_TTL);
    return oyKorsat(env, chat, null, t, sess.i);
  }
  await env.KV.delete(`oy:${uid}`);
  const och = t.savollar.map((q, n) => n).filter((n) => t.savollar[n].tur === "o");
  return edit(env, chat, null, {
    text: `🏁 <b>${esc(t.nomi)}</b>\nOchiq va yozma savollar\n\n` +
      t.savollar.map((q, n) => `${OY_BELGI[sess.jv[n] ?? 0]} ${esc(q.teg)}`).join("\n") +
      (och.length ? `\n\nOchiq savollar: <b>${och.filter((n) => sess.jv[n] === 2).length}/${och.length}</b>` : ""),
    reply_markup: { inline_keyboard: [[{ text: "🔁 Qayta yechish", callback_data: `oyt:${t.id}` }], [{ text: "✍️ Boshqa to‘plam", callback_data: "oy" }], ORQAGA] },
  });
}

// ---------- adaptiv test ----------
// "Adaptiv kimyo testlari" ilovasidagi algoritm, botga moslangan:
// 1) Har bir o'quvchi uchun har bir kichik mavzu (kitobdagi bo'lim) bo'yicha o'zlashtirish:
//    m = (c + K·g) / (n + K), g — shu kichik mavzu bo'yicha barcha o'quvchilar o'rtachasi (Bayes tuzatishi).
//    Oson savolni yechish 0,8 ball, qiyinini yecholmaslik 0,2 ball; har testdan keyin eski natijalar 0,85 ga kamayadi.
// 2) Savollar mavzularga o'zlashtirishga qarab bo'linadi: qiynalgan mavzuga ko'p, yaxshi bilganiga kam (Sent-Lague).
// 3) Mavzu ichida zaif va hali tekshirilmagan kichik mavzularga ustunlik; daraja ham moslashadi:
//    zaif (<45%) — 1-daraja, o'rta (45–69%) — 2-daraja, yaxshi (≥70%) — 3-daraja. Birinchi test — diagnostik (2-daraja).
const AD_SONI = 30;
const AD_K = 2;
const AD_F = 0.7;
const AD_KORILGAN = 600;
const AD_DOIRA = {
  s0: { nom: "Hamma mavzular", dan: 1, gacha: 58 },
  s1: { nom: "Umumiy kimyo (1–32)", dan: 1, gacha: 32 },
  s2: { nom: "Anorganik kimyo (33–41)", dan: 33, gacha: 41 },
  s3: { nom: "Organik kimyo (42–53)", dan: 42, gacha: 53 },
  s4: { nom: "Masalalar: oleum, plastinka, aralashma (54–58)", dan: 54, gacha: 58 },
};
const AD = () => DATA.adaptiv || [];
const adMavzu = (n) => AD().find((m) => m.n === n);
const adKalit = (n, b) => `${n}|${b}`;

function adDoira(sc) {
  if (AD_DOIRA[sc]) return { nom: AD_DOIRA[sc].nom, mavzular: AD().filter((m) => m.n >= AD_DOIRA[sc].dan && m.n <= AD_DOIRA[sc].gacha) };
  const m = sc.startsWith("m") && adMavzu(Number(sc.slice(1)));
  return m ? { nom: `${m.n}. ${m.nom}`, mavzular: [m] } : null;
}

const adW = (m) => 1 - AD_F + AD_F * Math.pow((1 - m) / 0.5, 3);
function adTanla(items, k) {
  const pool = items.slice(), out = [];
  while (out.length < k && pool.length) {
    const tot = pool.reduce((a, b) => a + b.w, 0);
    let r = Math.random() * tot, i = 0;
    for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}
const adOncha = (a) => (a && a[1] >= 3 ? (a[0] + 1) / (a[1] + 2) : null);

// o'quvchining kichik mavzu va mavzu bo'yicha bahosi
function adBaho(p, g, m) {
  const subs = m.bolimlar.map((_, b) => {
    const k = adKalit(m.n, b);
    const a = p.s[k];
    const pr = adOncha(g[k]) ?? adOncha(g[`${m.n}`]) ?? 0.5;
    return a && a[3] ? { b, m: (a[0] + AD_K * pr) / (a[1] + AD_K), rc: a[2], rn: a[3], bor: true } : { b, m: pr, rc: 0, rn: 0, bor: false };
  });
  let c = 0, n = 0, rc = 0, rn = 0;
  m.bolimlar.forEach((_, b) => { const a = p.s[adKalit(m.n, b)]; if (a) { c += a[0]; n += a[1]; rc += a[2]; rn += a[3]; } });
  const pr = adOncha(g[`${m.n}`]) ?? 0.5;
  return { subs, m: rn ? (c + AD_K * pr) / (n + AD_K) : pr, rc, rn, bor: rn > 0 };
}

async function adProfil(env, uid) {
  return (await kvGet(env, `ad:${uid}`)) || { s: {}, k: [], testlar: 0 };
}

function adReja(p, g, mavzular) {
  const N = AD_SONI;
  const TM = new Map(mavzular.map((m) => [m.n, adBaho(p, g, m)]));
  const tw = mavzular.map((m) => ({ m, w: adW(TM.get(m.n).m) }));
  const alloc = new Map(mavzular.map((m) => [m.n, 0]));
  const yaxshi = (m) => TM.get(m.n).bor && TM.get(m.n).m >= 0.85;
  const must = tw.filter((x) => !yaxshi(x.m));
  let rest = N;
  if (must.length && N >= must.length) { must.forEach((x) => alloc.set(x.m.n, 1)); rest -= must.length; }
  else { adTanla(must.length ? must : tw, N).forEach((x) => alloc.set(x.m.n, 1)); rest = N - [...alloc.values()].reduce((a, b) => a + b, 0); }
  for (let k = 0; k < rest; k++) {
    let best = null, bv = -1;
    tw.forEach((x) => { const v = x.w / (alloc.get(x.m.n) + 0.5) + Math.random() * 1e-9; if (v > bv) { bv = v; best = x; } });
    alloc.set(best.m.n, alloc.get(best.m.n) + 1);
  }
  const korilgan = new Set(p.k);
  const tanlangan = new Set();
  const savollar = [];
  mavzular.forEach((m) => {
    let k = alloc.get(m.n);
    if (!k) return;
    const tm = TM.get(m.n);
    const subs = tm.subs.map((s) => ({ ...s, w: adW(s.m) * (s.bor ? 1 : 1.15) }));
    while (k > 0) {
      const take = adTanla(subs, Math.min(k, subs.length));
      take.forEach((s) => {
        const daraja = s.bor || tm.bor ? (s.m < 0.45 ? 1 : s.m < 0.7 ? 2 : 3) : 2;
        // avval: shu bo'lim + shu daraja, ko'rilmagan; keyin yaqin daraja; keyin butun mavzu
        const ok = (i, q, yangi) => !tanlangan.has(`${m.n}.${i}`) && (!yangi || !korilgan.has(`${m.n}.${i}`));
        const nomzod = [];
        m.q.forEach((q, i) => nomzod.push({ i, q }));
        const bosqich = [
          (x) => x.q[3] === s.b && x.q[4] === daraja && ok(x.i, x.q, true),
          (x) => x.q[3] === s.b && Math.abs(x.q[4] - daraja) === 1 && ok(x.i, x.q, true),
          (x) => x.q[3] === s.b && ok(x.i, x.q, true),
          (x) => x.q[4] === daraja && ok(x.i, x.q, true),
          (x) => ok(x.i, x.q, true),
          (x) => x.q[3] === s.b && ok(x.i, x.q, false),
          (x) => ok(x.i, x.q, false),
        ];
        for (const f of bosqich) {
          const l = nomzod.filter(f);
          if (l.length) {
            const x = l[Math.floor(Math.random() * l.length)];
            tanlangan.add(`${m.n}.${x.i}`);
            savollar.push([m.n, x.i]);
            break;
          }
        }
      });
      k -= take.length;
    }
  });
  return savollar.sort((a, b) => adMavzu(a[0]).q[a[1]][4] - adMavzu(b[0]).q[b[1]][4] || a[0] - b[0]);
}

function adSavol([n, i]) {
  const m = adMavzu(n);
  const q = m.q[i];
  return { s: q[0], v: q[1], t: q[2], i: "", teg: `${n}-mavzu · ${m.bolimlar[q[3]]} · ${q[4]}-daraja` };
}

function adTest(sess) {
  return { id: "ad", nomi: "🎯 Adaptiv test", adaptiv: true, savollar: sess.ad.q.map(adSavol) };
}

function sessTest(sess) {
  return sess.ad ? adTest(sess) : testTop(sess.test);
}

const adBelgi = (m) => (m < 0.45 ? "🔴" : m < 0.7 ? "🟡" : "🟢");
const foizi = (x) => `${Math.round(x * 100)}%`;

async function adaptivBolim(env, chat, msgId, uid) {
  const p = await adProfil(env, uid);
  const bor = Object.keys(p.s).length > 0;
  return edit(env, chat, msgId, {
    text:
      "🎯 <b>Adaptiv test</b>\n\n" +
      `Har bir test ${AD_SONI} ta savol, <b>sizning natijalaringizga moslab</b> tuziladi:\n` +
      "▫️ qiynalgan mavzularingizdan ko‘proq, yaxshi bilganlaringizdan kamroq savol tushadi;\n" +
      "▫️ zaif mavzuda oson, yaxshi o‘zlashtirilgan mavzuda qiyin savol beriladi;\n" +
      "▫️ yechgan savollaringiz qaytarilmaydi.\n\n" +
      "Savollar: «Kimyo. Mavzulashtirilgan testlar to‘plami», 2-qism (58 mavzu).\n" +
      (bor ? `\nSiz ${p.testlar} ta adaptiv test yechgansiz. Bo‘limni tanlang:` : "\nBirinchi test diagnostik bo‘ladi. Bo‘limni tanlang:"),
    reply_markup: {
      inline_keyboard: [
        ...["s1", "s2", "s3", "s4", "s0"].map((k) => [{ text: AD_DOIRA[k].nom, callback_data: `a:${k}` }]),
        [{ text: "📋 Bitta mavzuni tanlash", callback_data: "am:1" }],
        ...(bor ? [[{ text: "📊 Mening darajam", callback_data: "ads" }]] : []),
        ORQAGA,
      ],
    },
  });
}

async function adMavzular(env, chat, msgId, sahifa) {
  const hammasi = AD();
  const yarim = Math.ceil(hammasi.length / 2);
  const ms = sahifa === 2 ? hammasi.slice(yarim) : hammasi.slice(0, yarim);
  const qator = [];
  for (let i = 0; i < ms.length; i += 2) {
    qator.push(ms.slice(i, i + 2).map((m) => ({ text: `${m.n}. ${m.nom}`.slice(0, 40), callback_data: `a:m${m.n}` })));
  }
  return edit(env, chat, msgId, {
    text: `📋 <b>Mavzuni tanlang</b> (${sahifa}/2)`,
    reply_markup: {
      inline_keyboard: [
        ...qator,
        [sahifa === 1 ? { text: "Keyingi ➡️", callback_data: "am:2" } : { text: "⬅️ Oldingi", callback_data: "am:1" }, { text: "🎯 Adaptiv test", callback_data: "ad" }],
      ],
    },
  });
}

async function adBoshla(env, chat, msgId, uid, sc) {
  const doira = adDoira(sc);
  if (!doira || !doira.mavzular.length) return edit(env, chat, msgId, { text: "Bu bo‘lim topilmadi.", reply_markup: { inline_keyboard: [[{ text: "🎯 Adaptiv test", callback_data: "ad" }]] } });
  const p = await adProfil(env, uid);
  const g = (await kvGet(env, "adg")) || {};
  const q = adReja(p, g, doira.mavzular);
  if (!q.length) return edit(env, chat, msgId, { text: "Savollar topilmadi.", reply_markup: { inline_keyboard: [ORQAGA] } });
  const sess = { test: "ad", i: 0, togri: 0, xato: [], ad: { sc, q, j: [] } };
  await kvPut(env, `s:${uid}`, sess, SESS_TTL);
  return edit(env, chat, msgId, savolMatni(adTest(sess), 0, sess));
}

async function adYakunla(env, chat, msgId, uid, sess) {
  const p = await adProfil(env, uid);
  const g = (await kvGet(env, "adg")) || {};
  // shu testda uchragan kichik mavzular: eski natijalar 0,85 ga kamayadi, keyin yangilari qo'shiladi
  const yangi = {};
  sess.ad.q.forEach(([n, i], k) => {
    const q = adMavzu(n).q[i];
    const ok = sess.ad.j[k] === 1;
    const y = ok ? (q[4] === 1 ? 0.8 : 1) : q[4] === 3 ? 0.2 : 0;
    const key = adKalit(n, q[3]);
    const a = (yangi[key] = yangi[key] || [0, 0, 0, 0]);
    a[0] += y; a[1] += 1; a[2] += ok ? 1 : 0; a[3] += 1;
    for (const gk of [key, `${n}`]) {
      const b = (g[gk] = g[gk] || [0, 0]);
      b[0] += y; b[1] += 1;
    }
  });
  for (const [key, a] of Object.entries(yangi)) {
    const o = p.s[key] || [0, 0, 0, 0];
    p.s[key] = [+(o[0] * 0.85 + a[0]).toFixed(3), +(o[1] * 0.85 + a[1]).toFixed(3), o[2] + a[2], o[3] + a[3]];
  }
  p.k = [...p.k, ...sess.ad.q.map(([n, i]) => `${n}.${i}`)].slice(-AD_KORILGAN);
  p.testlar = (p.testlar || 0) + 1;
  await kvPut(env, `ad:${uid}`, p);
  await kvPut(env, "adg", g);
  await env.KV.delete(`s:${uid}`);

  const jami = sess.ad.q.length;
  const foiz = Math.round((sess.togri / jami) * 100);
  // shu testdagi mavzular bo'yicha
  const boy = new Map();
  sess.ad.q.forEach(([n], k) => { const x = boy.get(n) || [0, 0]; x[0] += sess.ad.j[k] === 1 ? 1 : 0; x[1]++; boy.set(n, x); });
  const qatorlar = [...boy.entries()].sort((a, b) => a[0] - b[0]).map(([n, [c, t]]) => `${c === t ? "✅" : c ? "➖" : "❌"} ${n}. ${esc(adMavzu(n).nom.slice(0, 45))} — ${c}/${t}`);
  // eng zaif kichik mavzular (natijasi borlari)
  const zaif = [];
  AD().forEach((m) => adBaho(p, g, m).subs.forEach((s) => { if (s.bor && s.rc < s.rn) zaif.push({ m, s }); }));
  zaif.sort((a, b) => a.s.m - b.s.m);
  const baho = foiz >= 90 ? "🏆 A’lo!" : foiz >= 70 ? "🔥 Juda yaxshi!" : foiz >= 50 ? "👍 Yaxshi" : "📖 Yana mashq qiling";
  return edit(env, chat, msgId, {
    text:
      `🏁 <b>🎯 Adaptiv test</b> · ${esc(adDoira(sess.ad.sc)?.nom || "")}\n\n` +
      `Natija: <b>${sess.togri}/${jami}</b> (${foiz}%) — ${baho}\n` +
      (sess.xato.length ? `Xato savollar: ${sess.xato.join(", ")}\n` : "Birorta ham xato yo‘q! 💯\n") +
      `\n<b>Mavzular bo‘yicha:</b>\n${qatorlar.join("\n")}\n` +
      (zaif.length
        ? `\n<b>Takrorlash kerak:</b>\n` + zaif.slice(0, 3).map(({ m, s }) => `${adBelgi(s.m)} ${m.n}-mavzu: ${esc(m.bolimlar[s.b])} (${s.rc}/${s.rn})`).join("\n") + "\n"
        : "") +
      "\n➡️ Keyingi test shu natijaga qarab tuziladi: zaif mavzulardan ko‘proq savol tushadi.",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🎯 Keyingi adaptiv test", callback_data: `a:${sess.ad.sc}` }],
        [{ text: "📊 Mening darajam", callback_data: "ads" }, { text: "🔀 Boshqa bo‘lim", callback_data: "ad" }],
        ORQAGA,
      ],
    },
  });
}

async function adDaraja(env, chat, msgId, uid) {
  const p = await adProfil(env, uid);
  const g = (await kvGet(env, "adg")) || {};
  const qator = [];
  let rc = 0, rn = 0;
  AD().forEach((m) => {
    const b = adBaho(p, g, m);
    if (!b.bor) return;
    rc += b.rc; rn += b.rn;
    qator.push(`${adBelgi(b.m)} ${m.n}. ${esc(m.nom.slice(0, 30))} — <b>${foizi(b.m)}</b> (${b.rc}/${b.rn})`);
  });
  return edit(env, chat, msgId, {
    text:
      "📊 <b>Mening darajam</b> (adaptiv testlar bo‘yicha)\n\n" +
      (rn
        ? `Jami: <b>${rc}/${rn}</b> to‘g‘ri, ${p.testlar} ta test.\n🔴 zaif (&lt;45%) · 🟡 o‘rta · 🟢 yaxshi (≥70%)\n\n` + qator.slice(0, 58).join("\n")
        : "Hali adaptiv test yechmadingiz."),
    reply_markup: { inline_keyboard: [[{ text: "🎯 Adaptiv test", callback_data: "ad" }], ORQAGA] },
  });
}

// ---------- bo'limlar ----------
async function edit(env, chat, msgId, m) {
  if (m.document) {
    // hujjatli xabar: eskisini o'chirib, yangisini yuboradi (file_id keshlanadi)
    if (msgId) await tg(env, "deleteMessage", { chat_id: chat, message_id: msgId });
    const kalit = `f:${m.document}`;
    const fid = await env.KV.get(kalit);
    const r = await tg(env, "sendDocument", {
      chat_id: chat, document: fid || m.document, caption: m.text, parse_mode: "HTML",
      reply_markup: m.reply_markup, protect_content: true,
    });
    if (!fid && r?.ok && r.result?.document?.file_id) await env.KV.put(kalit, r.result.document.file_id);
    return r;
  }
  const body = { chat_id: chat, parse_mode: "HTML", disable_web_page_preview: true, ...m };
  if (msgId) {
    const r = await tg(env, "editMessageText", { ...body, message_id: msgId });
    // oldingi xabar hujjat (PDF) bo'lsa, matnini tahrirlab bo'lmaydi — o'chirib, yangisini yuboramiz
    if (r && !r.ok && /no text in the message|can't be edited/.test(r.description || "")) {
      await tg(env, "deleteMessage", { chat_id: chat, message_id: msgId });
      return tg(env, "sendMessage", body);
    }
    return r;
  }
  return tg(env, "sendMessage", body);
}

async function menyuniKorsat(env, chat, msgId, uid) {
  const u = await kvGet(env, `u:${uid}`);
  return edit(env, chat, msgId, menyu(u?.ism || "Do‘st"));
}

async function kunlikBolim(env, chat, msgId, uid) {
  const t = kunlikTest();
  const u = await kvGet(env, `u:${uid}`);
  const n = u?.natijalar?.[t.id];
  return edit(env, chat, msgId, {
    text:
      `<b>${t.nomi}</b>\n${t.savollar.length} ta savol · kanalda chiqqan testlardan\nHar kuni yangi savollar, hamma uchun bir xil.` +
      (n ? `\n\nBugungi natijangiz: <b>${n.ball}/${n.jami}</b>` : ""),
    reply_markup: { inline_keyboard: [[{ text: n ? "🔁 Qayta yechish" : "▶️ Boshlash", callback_data: `t:${t.id}` }], ORQAGA] },
  });
}

async function haftalikBolim(env, chat, msgId, uid) {
  const ts = ochiqTestlar().slice().reverse();
  const u = await kvGet(env, `u:${uid}`);
  if (!ts.length) return edit(env, chat, msgId, { text: "Haftalik testlar yakshanba kuni ochiladi. Kuting! ⏳", reply_markup: { inline_keyboard: [ORQAGA] } });
  return edit(env, chat, msgId, {
    text: "📚 <b>Haftalik testlar</b>\nMilliy sertifikat formatida. " + SERT_FOIZ + "%+ natijaga sertifikat beriladi.\n\n" +
      ts.map((t) => {
        const n = u?.natijalar?.[t.id];
        return `• <b>${esc(t.nomi)}</b> — ${esc(t.mavzu)} (${t.savollar.length} savol)` + (n ? ` · ✅ ${n.ball}/${n.jami}` : "");
      }).join("\n"),
    reply_markup: { inline_keyboard: [...ts.map((t) => [{ text: t.nomi, callback_data: `t:${t.id}` }]),
      [{ text: "✍️ Ochiq va yozma savollar", callback_data: "oy" }], ORQAGA] },
  });
}

async function reytingMatni(env, uid) {
  const r = (await kvGet(env, `r:${haftaKaliti()}`)) || {};
  const royxat = Object.entries(r).sort((a, b) => b[1].ball - a[1].ball);
  const medal = ["🥇", "🥈", "🥉"];
  let t = "🏆 <b>Haftalik reyting</b> (to‘g‘ri javoblar soni)\n\n";
  if (!royxat.length) t += "Bu hafta hali hech kim test yechmadi. Birinchi bo‘ling! 💪";
  t += royxat.slice(0, 10).map(([id, e], n) => `${medal[n] || `${n + 1}.`} ${esc(e.ism)} — <b>${e.ball}</b> ball`).join("\n");
  if (uid) {
    const o = royxat.findIndex(([id]) => id === String(uid));
    if (o >= 10) t += `\n…\n${o + 1}. Siz — <b>${royxat[o][1].ball}</b> ball`;
  }
  return { t, royxat };
}

async function reytingBolim(env, chat, msgId, uid) {
  const { t } = await reytingMatni(env, uid);
  return edit(env, chat, msgId, { text: t + "\n\n📅 Reyting har dushanba yangilanadi. Yakshanba kechqurun g‘oliblar kanalda e’lon qilinadi.", reply_markup: { inline_keyboard: [ORQAGA] } });
}

async function natijaBolim(env, chat, msgId, uid) {
  const u = await kvGet(env, `u:${uid}`);
  const n = Object.entries(u?.natijalar || {}).sort((a, b) => (a[1].sana < b[1].sana ? 1 : -1));
  return edit(env, chat, msgId, {
    text: "👤 <b>Natijalarim</b>\n\n" + (n.length ? n.slice(0, 20).map(([id, x]) => `• ${esc(x.nomi)}: <b>${x.ball}/${x.jami}</b> (${x.foiz}%)`).join("\n") : "Hali test yechmadingiz."),
    reply_markup: { inline_keyboard: [ORQAGA] },
  });
}

async function sertifikatBolim(env, chat, msgId, uid) {
  const u = await kvGet(env, `u:${uid}`);
  const mos = Object.entries(u?.natijalar || {}).filter(([id, x]) => !id.startsWith("kun-") && x.foiz >= SERT_FOIZ);
  return edit(env, chat, msgId, {
    text: "🎓 <b>Sertifikat</b>\n\nHaftalik testdan kamida <b>" + SERT_FOIZ + "%</b> natija olsangiz, ismingiz yozilgan PDF sertifikat beriladi.\n\n" +
      (mos.length ? "Sizda mavjud:" : "Hozircha sertifikat yo‘q. 📚 Haftalik testni yeching!"),
    reply_markup: { inline_keyboard: [...mos.map(([id, x]) => [{ text: `🎓 ${x.nomi} (${x.foiz}%)`, callback_data: `c:${id}` }]), ORQAGA] },
  });
}

async function materialBolim(env, chat, msgId) {
  const m = DATA.materiallar.slice().reverse();
  return edit(env, chat, msgId, {
    text: "🎁 <b>Bepul materiallar</b>\n\nKeraklisini tanlang, fayl darhol yuboriladi:",
    reply_markup: { inline_keyboard: [...m.map((x, i) => [{ text: x.nomi.slice(0, 60), callback_data: `m:${DATA.materiallar.length - 1 - i}` }]), ORQAGA] },
  });
}

// O'quvchilarning milliy sertifikat natijalari: kanal postlari yillar bo'yicha (bot/sertifikatlar.json)
const NATIJA_KANAL = "@biokimyoatm";
const SN = () => DATA.sertifikatlar || [];
const snSoni = (y) => y.bolimlar.reduce((a, b) => a + b.ids.length, 0);

async function natijaYillar(env, chat, msgId) {
  const yillar = SN();
  return edit(env, chat, msgId, {
    text: "🏅 <b>O‘quvchilarimizning milliy sertifikat natijalari</b>\n\nYilni tanlang:",
    reply_markup: {
      inline_keyboard: [...yillar.map((y, i) => [{ text: `📅 ${y.yil}-yil (${snSoni(y)} ta)`, callback_data: `sy:${i}` }]), ORQAGA],
    },
  });
}

async function natijaYil(env, chat, msgId, yi) {
  const y = SN()[yi];
  if (!y) return natijaYillar(env, chat, msgId);
  return edit(env, chat, msgId, {
    text: `🏅 <b>${y.yil}-yil sertifikat natijalari</b>\n\nBo‘limni tanlang, natijalar shu yerga yuboriladi:`,
    reply_markup: {
      inline_keyboard: [
        ...y.bolimlar.map((b, i) => [{ text: `${b.nomi} (${b.ids.length})`, callback_data: `sb:${yi}:${i}` }]),
        [{ text: `📦 ${y.yil}-yil hammasi`, callback_data: `sb:${yi}:all` }],
        [{ text: "⬅️ Yillar", callback_data: "sn" }, ...ORQAGA],
      ],
    },
  });
}

async function natijaYubor(env, chat, uid, yi, bi) {
  const y = SN()[yi];
  if (!y) return;
  const bolimlar = bi === "all" ? y.bolimlar : [y.bolimlar[Number(bi)]].filter(Boolean);
  if (!bolimlar.length) return;
  // Bir xil bo'limni qayta-qayta bosib yuborishdan himoya (1 daqiqa)
  const kalit = `sn:${uid}:${yi}:${bi}`;
  if (await env.KV.get(kalit)) {
    return edit(env, chat, null, { text: "⏳ Bu natijalar hozirgina yuborildi. Bir daqiqadan so‘ng qayta urinib ko‘ring." });
  }
  await env.KV.put(kalit, "1", { expirationTtl: 60 });
  for (const b of bolimlar) {
    await edit(env, chat, null, { text: `🏅 <b>${esc(b.nomi)}</b>` });
    for (let i = 0; i < b.ids.length; i += 100) {
      await tg(env, "copyMessages", { chat_id: chat, from_chat_id: b.kanal || NATIJA_KANAL, message_ids: b.ids.slice(i, i + 100) });
    }
  }
  return edit(env, chat, null, {
    text: "✅ Natijalar yuborildi.\n\nSiz ham shunday natijaga erishing: 📝 kunlik va 📚 haftalik testlarni yeching!\n👉 @kimyo_noldann",
    reply_markup: { inline_keyboard: [[{ text: `⬅️ ${y.yil}-yil`, callback_data: `sy:${yi}` }, { text: "📅 Yillar", callback_data: "sn" }], ORQAGA] },
  });
}

async function sertifikatBer(env, chat, uid, testId) {
  const u = await kvGet(env, `u:${uid}`);
  const n = u?.natijalar?.[testId];
  if (!n || n.foiz < SERT_FOIZ || testId.startsWith("kun-")) return edit(env, chat, null, { text: "Bu test uchun sertifikat olish sharti bajarilmagan." });
  if (!u.toliqIsm) {
    await kvPut(env, `w:${uid}`, { kut: "ism", test: testId }, 1800);
    return edit(env, chat, null, { text: "✍️ Sertifikatga yoziladigan <b>ism va familiyangizni</b> yuboring.\nMasalan: <i>Aliyev Jasur</i>" });
  }
  const test = DATA.testlar.find((t) => t.id === testId);
  const raqam = `BK-${testId.replace(/\D/g, "").slice(2)}-${String(uid).slice(-5)}`;
  const pdf = await sertifikatPDF({ ism: u.toliqIsm, test: test?.nomi || n.nomi, mavzu: test?.mavzu || "", ball: n.ball, jami: n.jami, foiz: n.foiz, sana: n.sana, raqam });
  const fd = new FormData();
  fd.append("chat_id", String(chat));
  fd.append("caption", `🎓 Tabriklaymiz, ${u.toliqIsm}!\n${n.nomi}: ${n.ball}/${n.jami} (${n.foiz}%)\n\n👉 @kimyo_noldann`);
  fd.append("document", new Blob([pdf], { type: "application/pdf" }), `sertifikat-${raqam}.pdf`);
  const base = env.TG_API || "https://api.telegram.org";
  return fetch(`${base}/bot${env.BOT_TOKEN}/sendDocument`, { method: "POST", body: fd });
}

// ---------- marshrutlash ----------
async function onMessage(env, msg) {
  if (msg.chat.type !== "private") return;
  const from = msg.from;
  const chat = msg.chat.id;
  const text = (msg.text || "").trim();
  await foydalanuvchi(env, from);

  // Sertifikat uchun ism kutilyapti
  const w = await kvGet(env, `w:${from.id}`);
  if (w && w.kut === "ism" && text && !text.startsWith("/")) {
    const ism = text.replace(/\s+/g, " ").slice(0, 60);
    if (ism.length < 3) return edit(env, chat, null, { text: "Iltimos, to‘liq ism-familiyani yozing." });
    const u = await kvGet(env, `u:${from.id}`);
    u.toliqIsm = ism;
    await kvPut(env, `u:${from.id}`, u);
    await env.KV.delete(`w:${from.id}`);
    return sertifikatBer(env, chat, from.id, w.test);
  }

  if (text === "/stat" && env.ADMIN_ID && String(from.id) === String(env.ADMIN_ID)) {
    const st = (await kvGet(env, "stat")) || { jami: 0 };
    const r = (await kvGet(env, `r:${haftaKaliti()}`)) || {};
    return edit(env, chat, null, { text: `📊 Foydalanuvchilar: <b>${st.jami}</b>\nBu hafta test yechganlar: <b>${Object.keys(r).length}</b>` });
  }

  const yoq = await obunami(env, from.id, text.startsWith("/start"));
  if (yoq.length) return edit(env, chat, null, obunaXabari(yoq));
  if (text.startsWith("/")) await env.KV.delete(`oy:${from.id}`);
  else if (await oyMatn(env, chat, from.id, text)) return;
  return menyuniKorsat(env, chat, null, from.id);
}

async function onCallback(env, cb) {
  const from = cb.from;
  const chat = cb.message.chat.id;
  const mid = cb.message.message_id;
  const d = cb.data || "";

  if (d.startsWith("he:")) return haftalikElonTasdiq(env, cb);
  if (d === "ig") {
    await env.KV.put(`ig:${from.id}`, "1");
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
    return edit(env, chat, null, {
      text: "📸 Instagram sahifamizga obuna bo‘ling, so‘ng yuqoridagi <b>✅ Tekshirish</b> tugmasini bosing.",
      reply_markup: { inline_keyboard: [[{ text: "📸 Instagramni ochish", url: `https://www.instagram.com/${INSTAGRAM}/` }]] },
    });
  }
  if (d === "chk") {
    const yoq = await obunami(env, from.id, true);
    if (yoq.length) {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "❗️ Hali hamma kanalga obuna bo‘lmadingiz", show_alert: true });
      return edit(env, chat, mid, obunaXabari(yoq));
    }
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "✅ Rahmat! Xush kelibsiz" });
    await foydalanuvchi(env, from);
    return menyuniKorsat(env, chat, mid, from.id);
  }

  const yoq = await obunami(env, from.id);
  if (yoq.length) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
    return edit(env, chat, mid, obunaXabari(yoq));
  }

  // boshqa bo'limga o'tilsa, yozilgan matn ochiq savolga javob deb olinmasin
  if (!d.startsWith("oy") && (await env.KV.get(`oy:${from.id}`))) await env.KV.delete(`oy:${from.id}`);
  if (d.startsWith("my:")) return milliyYechim(env, chat, from.id, Number(d.slice(3)), cb.id);
  if (d.startsWith("j:")) {
    const [, i, k] = d.split(":");
    return javob(env, chat, mid, from.id, Number(i), Number(k), cb.id);
  }
  await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
  if (d === "men") return menyuniKorsat(env, chat, mid, from.id);
  if (d.startsWith("oy")) return oyTugma(env, chat, mid, from.id, d);
  if (d === "kun") return kunlikBolim(env, chat, mid, from.id);
  if (d === "ad") return adaptivBolim(env, chat, mid, from.id);
  if (d === "ms") return milliyBolim(env, chat, mid);
  if (d.startsWith("msy:")) return milliyYil(env, chat, mid, Number(d.slice(4)));
  if (d.startsWith("msb:")) return milliyKirish(env, chat, mid, d.slice(4));
  if (d === "ads") return adDaraja(env, chat, mid, from.id);
  if (d.startsWith("am:")) return adMavzular(env, chat, mid, Number(d.slice(3)) === 2 ? 2 : 1);
  if (d.startsWith("a:")) return adBoshla(env, chat, mid, from.id, d.slice(2));
  if (d === "hft") return haftalikBolim(env, chat, mid, from.id);
  if (d === "rey") return reytingBolim(env, chat, mid, from.id);
  if (d === "nat") return natijaBolim(env, chat, mid, from.id);
  if (d === "srt") return sertifikatBolim(env, chat, mid, from.id);
  if (d === "mat") return materialBolim(env, chat, mid);
  if (d === "sn") return natijaYillar(env, chat, mid);
  if (d.startsWith("sy:")) return natijaYil(env, chat, mid, Number(d.slice(3)));
  if (d.startsWith("sb:")) {
    const [, yi, bi] = d.split(":");
    return natijaYubor(env, chat, from.id, Number(yi), bi);
  }
  if (d === "nxt") return keyingi(env, chat, mid, from.id);
  if (d === "fin") return yakunla(env, chat, mid, from);
  if (d === "stop") {
    await env.KV.delete(`s:${from.id}`);
    return menyuniKorsat(env, chat, mid, from.id);
  }
  if (d.startsWith("t:")) return testBoshla(env, chat, mid, from.id, d.slice(2));
  if (d.startsWith("c:")) return sertifikatBer(env, chat, from.id, d.slice(2));
  if (d.startsWith("m:")) {
    const m = DATA.materiallar[Number(d.slice(2))];
    if (m) return tg(env, "sendDocument", { chat_id: chat, document: m.url, caption: `${m.nomi}\n\n👉 @kimyo_noldann` });
  }
}

// Yakshanba kechqurun: haftalik g'oliblarni kanalga e'lon qilish
async function haftalikElon(env) {
  const { royxat } = await reytingMatni(env);
  if (!royxat.length) return;
  const me = await tg(env, "getMe", {});
  const bot = me.ok ? me.result.username : "";
  const medal = ["🥇", "🥈", "🥉"];
  const text =
    "🏆 <b>Haftaning eng faol o‘quvchilari</b>\n\n" +
    royxat.slice(0, 10).map(([id, e], n) => `${medal[n] || `${n + 1}.`} ${esc(e.ism)} — <b>${e.ball}</b> ball`).join("\n") +
    `\n\nTabriklaymiz! 🎉 Keyingi haftada siz ham ro‘yxatda bo‘ling:\n👉 @${bot} — kunlik test, haftalik test va sertifikat` +
    "\n\n🤝 <b>Do‘stingizni taklif qiling!</b> Kimyo va biologiyaga tayyorlanayotgan do‘stingizga kanal havolasini yuboring — " +
    "keyingi haftada reytingda birga bo‘ling:\n👉 <a href=\"https://t.me/kimyo_noldann\">@kimyo_noldann</a>";
  // Tasdiqlash qoidasi: kanalga to'g'ridan-to'g'ri chiqmaydi. Avval adminga ko'rsatiladi,
  // admin "✅ Kanalga tashlash" ni bossagina @kimyo_noldann ga chiqadi.
  // @biokimyoatm ga forward qilinmaydi (Najmiddin 2026-12-17: u kanalda haftada faqat 3 yangilik + 3 qo'llanma).
  if (!env.ADMIN_ID) { console.log("haftalik e'lon: ADMIN_ID yo'q, yuborilmadi"); return; }
  const kalit = new Date().toISOString().slice(0, 10);
  await env.KV.put(`elon:${kalit}`, text, { expirationTtl: 3 * 86400 });
  await tg(env, "sendMessage", { chat_id: env.ADMIN_ID, text, parse_mode: "HTML", disable_web_page_preview: true });
  await tg(env, "sendMessage", {
    chat_id: env.ADMIN_ID, parse_mode: "HTML",
    text: "👆 <b>Haftalik e'lon</b> (@kimyo_noldann). Tasdiqlamaguningizcha kanalga chiqmaydi.",
    reply_markup: { inline_keyboard: [[
      { text: "✅ Kanalga tashlash", callback_data: `he:ok:${kalit}` },
      { text: "❌ Chiqarmaslik", callback_data: `he:no:${kalit}` }]] },
  });
}

async function haftalikElonTasdiq(env, cb) {
  if (!env.ADMIN_ID || String(cb.from.id) !== String(env.ADMIN_ID))
    return tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "Faqat admin tasdiqlay oladi" });
  const [, tur, kalit] = cb.data.split(":");
  await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
  await tg(env, "editMessageReplyMarkup", { chat_id: cb.message.chat.id, message_id: cb.message.message_id });
  const text = await env.KV.get(`elon:${kalit}`);
  await env.KV.delete(`elon:${kalit}`);
  if (tur !== "ok") return tg(env, "sendMessage", { chat_id: cb.from.id, text: "❌ Haftalik e'lon chiqarilmaydi." });
  if (!text) return tg(env, "sendMessage", { chat_id: cb.from.id, text: "⚠️ E'lon eskirgan yoki allaqachon yuborilgan." });
  const r = await tg(env, "sendMessage", { chat_id: "@kimyo_noldann", text, parse_mode: "HTML" });
  return tg(env, "sendMessage", { chat_id: cb.from.id, text: r.ok ? "✅ Haftalik e'lon kanalga chiqdi." : `⚠️ Xato: ${r.description}` });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/webhook") return new Response("Bot ishlayapti ✅");
    if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
    const upd = await req.json();
    try {
      if (upd.message) await onMessage(env, upd.message);
      else if (upd.callback_query) await onCallback(env, upd.callback_query);
    } catch (e) {
      console.log("xato", e.stack || e);
    }
    return new Response("ok");
  },
  async scheduled(ev, env, ctx) {
    ctx.waitUntil(haftalikElon(env));
  },
};
