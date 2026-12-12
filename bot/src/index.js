// @biokimyoatm + @kimyo_noldann test boti (Cloudflare Worker)
// Faqat ikkala kanalga obuna bo'lganlar foydalanadi: test, reyting, sertifikat, materiallar.
import DATA from "./data.json";
import { sertifikatPDF } from "./sertifikat.js";

const KANALLAR = ["@kimyo_noldann", "@biokimyoatm"];
// Instagram obunasini bot tekshira olmaydi: foydalanuvchi "📸 Instagram" tugmasini bosib, sahifani ochgan bo'lishi kerak.
const INSTAGRAM = "akhmadjonov_najmiddin";
const KUNLIK_SONI = 10;
const SERT_FOIZ = 80;
const HARFLAR = ["A", "B", "C", "D", "E", "F"];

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

function testTop(id) {
  if (id.startsWith("kun-")) return kunlikTest(id.slice(4));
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

function obunaXabari(yoq) {
  return {
    text:
      "👋 <b>Assalomu alaykum!</b>\n\nBotdan foydalanish uchun quyidagilarga obuna bo‘ling, so‘ng <b>✅ Tekshirish</b> tugmasini bosing:\n\n" +
      yoq.map((k) => (k === "instagram" ? `▫️ 📸 Instagram: @${INSTAGRAM}` : `▫️ ${k}`)).join("\n"),
    reply_markup: {
      inline_keyboard: [
        ...yoq.map((k) =>
          k === "instagram"
            ? [{ text: `📸 Instagram: @${INSTAGRAM}`, callback_data: "ig" }]
            : [{ text: `➕ ${k}`, url: `https://t.me/${k.slice(1)}` }],
        ),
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
      "📝 <b>Kunlik test</b> — har kuni yangi 10 ta savol\n" +
      "📚 <b>Haftalik testlar</b> — sertifikat formatida\n" +
      "🏆 <b>Reyting</b> — haftaning eng yaxshilari\n" +
      "🎓 <b>Sertifikat</b> — testdan " + SERT_FOIZ + "% va undan yuqori natija uchun\n" +
      "🎁 <b>Materiallar</b> — bepul qo‘llanmalar\n" +
      "🏅 <b>Sertifikat natijalari</b> — o‘quvchilarimiz natijalari, yillar bo‘yicha",
    reply_markup: {
      inline_keyboard: [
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
  return {
    text:
      `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${test.savollar.length} · ✅ ${sess.togri}\n\n` +
      `<b>${esc(q.s)}</b>\n\n` +
      q.v.map((v, k) => `${HARFLAR[k]}) ${esc(v)}`).join("\n"),
    reply_markup: {
      inline_keyboard: [
        q.v.map((_, k) => ({ text: HARFLAR[k], callback_data: `j:${i}:${k}` })),
        [{ text: "⏹ To‘xtatish", callback_data: "stop" }],
      ],
    },
  };
}

async function testBoshla(env, chat, msgId, uid, testId) {
  const test = testTop(testId);
  if (!test || !test.savollar.length) return edit(env, chat, msgId, { text: "Bu test hozircha mavjud emas.", reply_markup: { inline_keyboard: [ORQAGA] } });
  const sess = { test: testId, i: 0, togri: 0, xato: [] };
  await kvPut(env, `s:${uid}`, sess, 7200);
  return edit(env, chat, msgId, savolMatni(test, 0, sess));
}

async function javob(env, chat, msgId, uid, i, k, cbId) {
  const sess = await kvGet(env, `s:${uid}`);
  if (!sess || sess.i !== i) return tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: "Bu savol eskirgan" });
  const test = testTop(sess.test);
  const q = test.savollar[i];
  const ok = k === q.t;
  if (ok) sess.togri++;
  else sess.xato.push(i + 1);
  sess.i++;
  await kvPut(env, `s:${uid}`, sess, 7200);
  tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: ok ? "✅ To‘g‘ri!" : `❌ To‘g‘ri javob: ${HARFLAR[q.t]}` });
  const izoh =
    (ok ? "✅ <b>To‘g‘ri!</b>" : `❌ <b>Noto‘g‘ri.</b> To‘g‘ri javob: <b>${HARFLAR[q.t]}) ${esc(q.v[q.t])}</b>`) +
    (q.i ? `\n💡 ${esc(q.i)}` : "");
  const oxirgi = sess.i >= test.savollar.length;
  return edit(env, chat, msgId, {
    text:
      `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${test.savollar.length}\n\n<b>${esc(q.s)}</b>\n\n` +
      q.v.map((v, n) => `${HARFLAR[n]}) ${esc(v)}`).join("\n") + `\n\n${izoh}`,
    reply_markup: { inline_keyboard: [[{ text: oxirgi ? "🏁 Natijani ko‘rish" : "Keyingi ➡️", callback_data: oxirgi ? "fin" : "nxt" }]] },
  });
}

async function keyingi(env, chat, msgId, uid) {
  const sess = await kvGet(env, `s:${uid}`);
  if (!sess) return menyuniKorsat(env, chat, msgId, uid);
  return edit(env, chat, msgId, savolMatni(testTop(sess.test), sess.i, sess));
}

async function yakunla(env, chat, msgId, from) {
  const uid = from.id;
  const sess = await kvGet(env, `s:${uid}`);
  if (!sess) return menyuniKorsat(env, chat, msgId, uid);
  const test = testTop(sess.test);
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

// ---------- bo'limlar ----------
function edit(env, chat, msgId, m) {
  const body = { chat_id: chat, parse_mode: "HTML", disable_web_page_preview: true, ...m };
  if (msgId) return tg(env, "editMessageText", { ...body, message_id: msgId });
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
    reply_markup: { inline_keyboard: [...ts.map((t) => [{ text: t.nomi, callback_data: `t:${t.id}` }]), ORQAGA] },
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
    text: "✅ Natijalar yuborildi.\n\nSiz ham shunday natijaga erishing: 📝 kunlik va 📚 haftalik testlarni yeching!\n👉 @biokimyoatm · @kimyo_noldann",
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
  fd.append("caption", `🎓 Tabriklaymiz, ${u.toliqIsm}!\n${n.nomi}: ${n.ball}/${n.jami} (${n.foiz}%)\n\n👉 @kimyo_noldann · @biokimyoatm`);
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
  return menyuniKorsat(env, chat, null, from.id);
}

async function onCallback(env, cb) {
  const from = cb.from;
  const chat = cb.message.chat.id;
  const mid = cb.message.message_id;
  const d = cb.data || "";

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

  if (d.startsWith("j:")) {
    const [, i, k] = d.split(":");
    return javob(env, chat, mid, from.id, Number(i), Number(k), cb.id);
  }
  await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
  if (d === "men") return menyuniKorsat(env, chat, mid, from.id);
  if (d === "kun") return kunlikBolim(env, chat, mid, from.id);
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
    if (m) return tg(env, "sendDocument", { chat_id: chat, document: m.url, caption: `${m.nomi}\n\n👉 @kimyo_noldann · @biokimyoatm` });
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
    `\n\nTabriklaymiz! 🎉 Keyingi haftada siz ham ro‘yxatda bo‘ling:\n👉 @${bot} — kunlik test, haftalik test va sertifikat\n\n👉 @kimyo_noldann`;
  const r = await tg(env, "sendMessage", { chat_id: "@kimyo_noldann", text, parse_mode: "HTML" });
  if (r.ok) await tg(env, "forwardMessage", { chat_id: "@biokimyoatm", from_chat_id: "@kimyo_noldann", message_id: r.result.message_id });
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
