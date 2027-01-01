// @kimyo_noldann test boti (Cloudflare Worker). @biokimyoatm 2026-12-17 dan to'xtatilgan.
// Birinchi 5 ta savol obunasiz, keyin @kimyo_noldann (va Instagram) obunasi so'raladi: test, reyting, sertifikat, materiallar.
import DATA from "./data.json";
import { sertifikatPDF } from "./sertifikat.js";

// @biokimyoatm to'xtatilgan (Najmiddin, 2026-12-17: "uzib qo'y hammayoqdan"): obuna talab qilinmaydi va eslatilmaydi.
const KANALLAR = ["@kimyo_noldann"];
// Instagram obunasini bot tekshira olmaydi: foydalanuvchi "📸 Instagram" tugmasini bosib, sahifani ochgan bo'lishi kerak.
const INSTAGRAM = "akhmadjonov_najmiddin";
const BOT = "yosh_kimyogar_bot";
// O‘yinlar sahifasi (oyinlar/index.html, GitHub Pages). OYIN_OCHIQ = false qilinsa, bo‘limni faqat admin ko‘radi.
const OYIN_URL = "https://najmiddinakhmadjonov011-pixel.github.io/telegram-kanal/";
const OYIN_OCHIQ = true; // Najmiddin, 2026-12-30: "Oyinni telegramga qosh"
const oyinBormi = (env, uid) => OYIN_OCHIQ || adminmi(env, uid);
const BEPUL = 5; // obunasiz yechib ko'rish mumkin bo'lgan savollar soni (Najmiddin, 2026-12-28)
const ESLATMA_SOAT = 18; // kunlik test eslatmasi, Toshkent vaqti
const TONG_SOAT = 8; // kunlik test hammaga ertalab (Najmiddin, 2027-01-01: "kunlik 10 ta savolni ertalabdan boshlab tashla", hamma ulanganlarga)
const KUNLIK_SONI = 10;
const SERT_FOIZ = 80;
const HARFLAR = ["A", "B", "C", "D", "E", "F"];
const SESS_TTL = 6 * 3600; // imtihon (180 daqiqa) uchun ham yetarli
const SESS_V = 2; // sessiya tuzilishi o'zgarsa oshiriladi: eski, tugallanmagan testlar bekor bo'ladi

// ---------- yordamchilar ----------
// Aloqa uzilsa yoki Telegram "sekinroq" desa (429) qayta uriniladi. Hech qachon xato tashlamaydi: {ok:false} qaytaradi.
// Ulanish umuman o'rnatilmagan bo'lsa so'rov bormagan — takrorlash xavfsiz. Aloqa o'rtada uzilsa, xabar borgan bo'lishi
// mumkin, shuning uchun send*/copy* ikki marta chiqib ketmasligi uchun takrorlanmaydi.
const ULANMADI = /ECONNREFUSED|ETIMEDOUT|ENETUNREACH|EHOSTUNREACH|EAI_AGAIN|ENOTFOUND|UND_ERR_CONNECT_TIMEOUT/;
async function tg(env, method, body) {
  const base = env.TG_API || "https://api.telegram.org";
  for (let n = 0; ; n++) {
    let kut;
    try {
      const r = await fetch(`${base}/bot${env.BOT_TOKEN}/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then((x) => x.json());
      if (r.error_code !== 429 || n >= 3 || (r.parameters?.retry_after ?? 99) > 10) return r;
      kut = r.parameters.retry_after * 1000;
    } catch (e) {
      const kod = String(e?.cause?.code || e?.message || e);
      if (n >= 3 || (/^(send|copy)/.test(method) && !ULANMADI.test(kod))) {
        console.log(`${method}: aloqa xatosi (${kod})`);
        return { ok: false, description: "tarmoq" };
      }
      kut = 500 * 2 ** n;
    }
    await new Promise((r) => setTimeout(r, kut));
  }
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
// 2026-12-29 dan savollar katta bazadan (mavzulashtirilgan to'plam): 4 ta oson, 4 ta o'rta, 2 ta qiyin, har xil mavzudan.
// Ketma-ket olinadi, shuning uchun ~10 oy davomida takrorlanmaydi.
const KUNLIK_YANGI = "2026-12-29";
const KUNLIK_TARKIB = [4, 4, 2];
let kunlikNavbat = null;
function kunlikTartib() {
  if (kunlikNavbat) return kunlikNavbat;
  const h = (t) => { let x = 2166136261; for (const c of t) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return (x ^ (x >>> 13)) >>> 0; };
  kunlikNavbat = [1, 2, 3].map((d) => AD().flatMap((m) =>
    m.q.map((q, i) => ({ id: [m.n, i], d: q[4], h: h(`${d}.${m.n}.${i}`) })).filter((x) => x.d === d).sort((a, b) => a.h - b.h)
      .map((x, tur) => ({ id: x.id, k: tur + h(`${d}:${tur}:${m.n}`) / 2 ** 32 })))
    .sort((a, b) => a.k - b.k).map((x) => x.id));
  return kunlikNavbat;
}
function kunlikYangi(sana) {
  const kun = Math.round((Date.parse(sana) - Date.parse(KUNLIK_YANGI)) / 86400000);
  return {
    id: `kun-${sana}`, nomi: `📝 Kunlik test · ${sana.slice(8, 10)}.${sana.slice(5, 7)}`, kunlik: true,
    savollar: kunlikTartib().flatMap((l, d) => Array.from({ length: KUNLIK_TARKIB[d] }, (_, k) => adSavol(l[(kun * KUNLIK_TARKIB[d] + k) % l.length]))),
  };
}

function kunlikTest(sana = bugun()) {
  if (sana >= KUNLIK_YANGI) return kunlikYangi(sana);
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

const GURUH = () => DATA.guruh || [];

function testTop(id) {
  if (id?.startsWith("gr-")) return GURUH().find((t) => t.id === id);
  if (id.startsWith("kun-")) return kunlikTest(id.slice(4));
  return MILLIY().find((t) => t.id === id) || ochiqTestlar().find((t) => t.id === id);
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
// igOch — "Instagram" bosilgach, o'sha tugma sahifani ochadigan havolaga aylanadi (Telegram bosilganini faqat shunday bildiradi)
function obunaXabari(yoq, igOch) {
  return {
    text:
      "🔓 <b>Davom etish uchun 2 ta sahifaga obuna bo‘ling</b>\n\nBot bepul. Obuna bo‘lgach, <b>✅ Tekshirish</b> ni bosing, to‘xtagan joyingizdan davom etasiz.\n\n" +
      OBUNALAR.map((o, n) => `${yoq.includes(o.k) ? "❌" : "✅"} ${n + 1}. ${o.nomi}`).join("\n"),
    reply_markup: {
      inline_keyboard: [
        ...OBUNALAR.map((o) => [
          o.k === "instagram"
            ? igOch ? { text: "📸 Instagram sahifasini ochish", url: `https://www.instagram.com/${INSTAGRAM}/` }
              : { text: `${yoq.includes(o.k) ? "➕" : "✅"} ${o.nomi}`, callback_data: "ig" }
            : { text: `${yoq.includes(o.k) ? "➕" : "✅"} ${o.nomi}`, url: o.url },
        ]),
        [{ text: "✅ Tekshirish", callback_data: "chk" }],
      ],
    },
  };
}

// ---------- bepul boshlash ----------
// Obuna BEPUL ta savolga javob berilgandan keyin so'raladi. Imtihon, material va sertifikat uchun darhol so'raladi.
const bepulSoni = async (env, uid) => Number(await env.KV.get(`b:${uid}`)) || 0;
async function bepulQosh(env, uid) {
  const n = await bepulSoni(env, uid);
  if (n < BEPUL) await env.KV.put(`b:${uid}`, String(n + 1));
}
function darhol(d) {
  d = d.replace(/^z:/, "");
  if (/^(c|m|sb|e2|yk|yv):/.test(d)) return true;
  return d.startsWith("t:") && !!testTop(d.slice(2))?.imtihon;
}
// Obuna kerak bo'lsa: so'raydi, bosilgan tugmani eslab qoladi (tekshirishdan keyin o'sha joydan davom etadi) va true qaytaradi
async function tosiq(env, chat, msgId, uid, davomi, hozir) {
  if (!hozir && (await bepulSoni(env, uid)) < BEPUL) return false;
  const yoq = await obunami(env, uid);
  if (!yoq.length) return false;
  if (davomi) await env.KV.put(`kd:${uid}`, davomi, { expirationTtl: 86400 });
  await edit(env, chat, msgId, obunaXabari(yoq));
  return true;
}

// ---------- hisob (/stat): kunlar bo'yicha yangi, faol va test tugatganlar, qayerdan kelgani ----------
async function hisob(env, uid, ozgar) {
  const k = `kst:${bugun()}`;
  const x = (await kvGet(env, k)) || { y: 0, t: 0, f: {}, m: {} };
  const yangiFaol = !x.f[uid];
  if (!yangiFaol && !ozgar) return;
  x.f[uid] = 1;
  ozgar?.(x);
  await kvPut(env, k, x, 40 * 86400);
}
async function statMatni(env) {
  const st = (await kvGet(env, "stat")) || { jami: 0 };
  const kunlar = await Promise.all(Array.from({ length: 7 }, (_, n) =>
    kvGet(env, `kst:${tashkent(new Date(Date.now() - n * 86400000)).toISOString().slice(0, 10)}`)));
  const yig = (l) => {
    const r = { y: 0, t: 0, f: new Set(), m: {} };
    for (const x of l.filter(Boolean)) {
      r.y += x.y; r.t += x.t;
      Object.keys(x.f).forEach((u) => r.f.add(u));
      for (const [m, n] of Object.entries(x.m)) r.m[m] = (r.m[m] || 0) + n;
    }
    return r;
  };
  const qator = (r) => `yangi <b>${r.y}</b> · foydalangan <b>${r.f.size}</b> · tugatilgan test <b>${r.t}</b>`;
  const b = yig(kunlar.slice(0, 1)), h = yig(kunlar);
  const es = Object.keys((await kvGet(env, "es")) || {}).length;
  return `📊 Jami foydalanuvchilar: <b>${st.jami}</b>\n\nBugun: ${qator(b)}\n7 kun: ${qator(h)}\n\n` +
    `Havoladan kelish (7 kun): kanaldan <b>${h.m.k || 0}</b>, do‘stidan <b>${h.m.d || 0}</b>, guruh testidan <b>${h.m.gr || 0}</b>\n🔔 Eslatma yoqqanlar: <b>${es}</b>\n\n` +
    "ℹ️ Kunlik hisob 2026-yil 28-dekabrdan yuritiladi.";
}

// ---------- havolalar: t.me/<bot>?start=k-kun (k — kanaldan, d — do'stidan) ----------
// Joylar: oyin — o'yinlar, kun — kunlik test, hafta — oxirgi haftalik test, m26 — mavzu, imtihon, menyu; gr-<nom> — guruh testi
const HAVOLA = /^(?:([kd])-(kun|hafta|imtihon|menyu|oyin|m\d{1,2})|(gr-[\w-]+))$/;
const havola = (joy) => `https://t.me/${BOT}?start=${joy}`;
const sinash = (joy, matn) => [{ text: "🤝 Do‘stimni sinayman", url: `https://t.me/share/url?url=${encodeURIComponent(havola(`d-${joy}`))}&text=${encodeURIComponent(matn)}` }];
async function joyOch(env, chat, msgId, from, joy) {
  if (joy.startsWith("gr-")) return grKirish(env, chat, msgId, from.id, joy);
  if (joy === "kun") return kunlikOch(env, chat, msgId, from.id);
  if (joy === "imtihon") return milliyBolim(env, chat, msgId);
  if (joy === "oyin") return oyinBolim(env, chat, msgId, from.id);
  if (joy === "hafta") {
    const t = ochiqTestlar().filter((x) => x.imtihon).at(-1);
    return t ? imKirish(env, chat, msgId, from.id, t.id) : haftalikBolim(env, chat, msgId, from.id);
  }
  if (/^m\d+$/.test(joy)) return mtMavzu(env, chat, msgId, from.id, Number(joy.slice(1)));
  return menyuniKorsat(env, chat, msgId, from.id);
}

// ---------- menyu ----------
function menyu(ism, davom, video, oyin) {
  return {
    text:
      `🧪 <b>${esc(ism)}, nimadan boshlaymiz?</b>\n\n` +
      "📝 <b>Bugungi test</b>: 10 ta savol, har kuni yangi\n" +
      "📚 <b>Mavzu bo‘yicha</b>: mavzuni tanlaysiz, bot test tuzadi\n" +
      "🏛 <b>Imtihon</b>: 43 savollik to‘liq variantlar, vaqt bilan" +
      (oyin ? "\n🎮 <b>O‘yinlar</b>: 20 ta kimyo o‘yini" : "") +
      (video ? `\n🎬 <b>${esc(DATA.yechimlar.nomi)}</b>: savollarning video yechimlari` : ""),
    reply_markup: {
      inline_keyboard: [
        ...(davom ? [DAVOM] : []),
        [{ text: "📝 Bugungi test", callback_data: "kun" }, ...(oyin ? [{ text: "🎮 O‘yinlar", callback_data: "oyin" }] : [])],
        [{ text: "📚 Mavzu bo‘yicha", callback_data: "mt" }, { text: "🏛 Imtihon", callback_data: "ms" }],
        ...(video ? [[{ text: `🎬 ${DATA.yechimlar.nomi}`, callback_data: "ye" }]] : []),
        [{ text: "👤 Natijalarim", callback_data: "nat" }, { text: "🏆 Reyting", callback_data: "rey" }],
        [{ text: "☰ Yana", callback_data: "yana" }],
      ],
    },
  };
}
async function oyinBolim(env, chat, msgId, uid) {
  if (!oyinBormi(env, uid)) return menyuniKorsat(env, chat, msgId, uid);
  return edit(env, chat, msgId, {
    text: "🎮 <b>Kimyo o‘yinlari</b>\n\n" +
      "🕵️ <b>Sarguzasht</b>: detektiv, boss jangi, bomba, element ovi\n" +
      "🔎 <b>Topish</b>: elementni top, men kimman, emoji kimyo\n" +
      "⚗️ <b>Reaksiya</b>: reaksiyani top, tarozi, zanjir\n" +
      "⚡️ <b>Tezlik va bahs</b>: bellashuv, 60 soniya, millioner",
    reply_markup: { inline_keyboard: [[{ text: "▶️ O‘ynash", web_app: { url: OYIN_URL } }], ORQAGA] },
  });
}
async function yanaBolim(env, chat, msgId, uid) {
  const es = ((await kvGet(env, "es")) || {})[uid] != null;
  const tongOff = !!((await kvGet(env, "tongoff")) || {})[uid];
  return edit(env, chat, msgId, {
    text: "☰ <b>Yana</b>\n\n" + (es ? `🔔 Kunlik test eslatmasi yoqilgan (soat ${ESLATMA_SOAT}:00).` : "🔕 Kunlik test eslatmasi o‘chiq."),
    reply_markup: { inline_keyboard: [
      [es ? { text: "🔕 Eslatmani o‘chirish", callback_data: "es:0" } : { text: "🔔 Har kuni eslatib tur", callback_data: "es:1" }],
      [tongOff ? { text: "☀️ Ertalabki testni yoqish", callback_data: "to:1" } : { text: "🔕 Ertalabki testni o‘chirish", callback_data: "to:0" }],
      [{ text: "🎁 Bepul materiallar", callback_data: "mat" }],
      [{ text: "🏅 O‘quvchilarimiz natijalari", callback_data: "sn" }],
      ORQAGA] },
  });
}

// ---------- kunlik test eslatmasi (faqat o'zi yoqqanlarga) ----------
// es = { uid: oxirgi yuborilgan sana }
async function eslatmaSozla(env, chat, msgId, uid, yoq) {
  const es = (await kvGet(env, "es")) || {};
  if (yoq) es[uid] = es[uid] || ""; else delete es[uid];
  await kvPut(env, "es", es);
  return edit(env, chat, msgId, {
    text: yoq ? `🔔 Eslatma yoqildi. Har kuni soat <b>${ESLATMA_SOAT}:00</b> da yangi test haqida yozaman. O‘sha kungi testni yechib bo‘lgan bo‘lsangiz, yozmayman.` : "🔕 Eslatma o‘chirildi.",
    reply_markup: { inline_keyboard: [ORQAGA] },
  });
}
async function eslatmaYubor(env) {
  const soati = tashkent().getUTCHours();
  if (soati < ESLATMA_SOAT || soati > ESLATMA_SOAT + 2) return;
  const sana = bugun();
  for (const uid of Object.keys((await kvGet(env, "es")) || {})) {
    const es = (await kvGet(env, "es")) || {};
    if (es[uid] == null || es[uid] === sana) continue;
    es[uid] = sana; // avval belgilanadi: xato bo'lsa ham bir kunda ikki marta yozilmasin
    await kvPut(env, "es", es);
    if ((await kvGet(env, `u:${uid}`))?.natijalar?.[`kun-${sana}`] || (await faolTest(env, uid))?.b) continue;
    const r = await edit(env, Number(uid), null, {
      text: "📝 <b>Bugungi test tayyor</b>\n10 ta savol, taxminan 10 daqiqa.",
      reply_markup: { inline_keyboard: [[{ text: "▶️ Boshlash", callback_data: "kun" }], [{ text: "🔕 Eslatmani o‘chirish", callback_data: "es:0" }]] },
    });
    if (r?.error_code === 403) { delete es[uid]; await kvPut(env, "es", es); } // botni bloklagan
  }
}

// ---------- kunlik test hammaga ertalab (o'chirib qo'yganlardan tashqari) ----------
// tongoff = { uid: 1 } — o'chirganlar; tong:<sana> = { uid: 1 } — bugun yuborilganlar
async function tongSozla(env, chat, msgId, uid, yoq) {
  const off = (await kvGet(env, "tongoff")) || {};
  if (yoq) delete off[uid]; else off[uid] = 1;
  await kvPut(env, "tongoff", off);
  return edit(env, chat, msgId, {
    text: yoq ? `☀️ Ertalabki test yoqildi. Har kuni soat <b>${TONG_SOAT}:00</b> da 10 ta savol yuboraman.` : "🔕 Ertalabki test o‘chirildi. Qayta yoqish: ☰ Yana.",
    reply_markup: { inline_keyboard: [ORQAGA] },
  });
}
async function tongYubor(env) {
  const soati = tashkent().getUTCHours();
  if (!env.USERS || soati < TONG_SOAT || soati > TONG_SOAT + 2) return;
  const sana = bugun(), k = `tong:${sana}`;
  const bor = (await kvGet(env, k)) || {};
  for (const uid of env.USERS()) {
    if (bor[uid] || ((await kvGet(env, "tongoff")) || {})[uid]) continue;
    bor[uid] = 1; // avval belgilanadi: bir kunda ikki marta yozilmasin
    await kvPut(env, k, bor, 2 * 86400);
    if ((await kvGet(env, `u:${uid}`))?.natijalar?.[`kun-${sana}`] || (await faolTest(env, uid))?.b) continue;
    await edit(env, Number(uid), null, {
      text: "☀️ <b>Bugungi 10 ta savol tayyor</b>\nTaxminan 10 daqiqa vaqt oladi.",
      reply_markup: { inline_keyboard: [[{ text: "▶️ Boshlash", callback_data: "kun" }], [{ text: "🔕 Ertalab yubormang", callback_data: "to:0" }]] },
    });
    await new Promise((r) => setTimeout(r, 50)); // Telegram: soniyasiga 30 tadan kam
  }
}

const ORQAGA = [{ text: "⬅️ Menyu", callback_data: "men" }];
const DAVOM = [{ text: "▶️ Testni davom ettirish", callback_data: "dav" }];

async function foydalanuvchi(env, from) {
  let u = await kvGet(env, `u:${from.id}`);
  if (!u) {
    u = { ism: from.first_name || "Do‘st", user: from.username || "", qoshilgan: bugun(), natijalar: {} };
    await kvPut(env, `u:${from.id}`, u);
    const st = (await kvGet(env, "stat")) || { jami: 0 };
    st.jami++;
    await kvPut(env, "stat", st);
    await hisob(env, from.id, (x) => x.y++);
  } else if (from.first_name && u.ism !== from.first_name) {
    u.ism = from.first_name;
    await kvPut(env, `u:${from.id}`, u);
  }
  return u;
}

// ---------- javobni tekshirish (hamma testlar uchun) ----------
// Savol turlari: tur yo'q — variantli (A–F); "m" — moslashtirish (t: har qatorning to'g'ri harfi);
// "o" — ochiq (javob — son, k: kalit); "y" — yozma ish (bot tekshirmaydi, o'quvchi o'zini baholaydi).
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
const ochiqKalit = (q) => q.k.flatMap(sonlar);
const kalitli = (q) => q.tur === "o" || q.tur === "m" || (!q.tur && q.t >= 0);

function togri_mi(q, a) {
  if (a == null || !kalitli(q)) return false;
  if (q.tur === "m") return q.t.every((x, n) => a[n] === x);
  if (q.tur !== "o") return a === q.t;
  const k = ochiqKalit(q), b = sonlar(a);
  return b.length === k.length && k.every((x, n) => Math.abs(b[n] - x) <= Math.abs(x) * 0.005 + 1e-12); // 0,5% yaxlitlash farqi
}
const javobBor = (q, a) => (q.tur === "m" ? !!a && q.t.every((_, n) => a[n] != null) : a != null);
function javobMatni(q, a) {
  if (a == null) return "—";
  if (q.tur === "m") return q.t.map((_, n) => `${n + 1}–${a[n] == null ? "…" : HARFLAR[a[n]]}`).join(", ");
  return q.tur === "o" ? String(a) : HARFLAR[a];
}
const kalitMatni = (q) => (q.tur === "o" ? q.k.join("; ") : javobMatni(q, q.t));

// Savolning o'zi: matn va variantlar
function savolTanasi(q) {
  return (q.teg ? `<i>${esc(q.teg)}</i>\n` : "") + (q.s ? `<b>${esc(q.s)}</b>\n` : "") +
    (q.pdf ? "\n📄 Savol PDF faylda, ochib ko‘ring." :
      q.tur === "m" ? "\n" + q.chap.map((x, n) => `${n + 1}. ${esc(x)}`).join("\n") + "\n\n" + q.ong.map((x, n) => `${HARFLAR[n]}) ${esc(x)}`).join("\n") :
      q.v ? "\n" + q.v.map((v, n) => `${HARFLAR[n]}) ${esc(v)}`).join("\n") : "");
}

function natija(test, sess) {
  const qs = test.savollar;
  const bor = qs.map((q, n) => n).filter((n) => kalitli(qs[n]));
  return {
    togri: bor.filter((n) => togri_mi(qs[n], sess.jv[n])).length,
    xato: bor.filter((n) => sess.jv[n] != null && !togri_mi(qs[n], sess.jv[n])).map((n) => n + 1),
    bosh: qs.map((q, n) => n).filter((n) => !javobBor(qs[n], sess.jv[n])).map((n) => n + 1),
  };
}
const xatoMatni = (xato, bosh) =>
  (xato.length ? `Xato savollar: ${xato.join(", ")}\n` : "") + (bosh.length ? `Javobsiz: ${bosh.join(", ")}\n` : "") +
  (xato.length || bosh.length ? "" : "Birorta ham xato yo‘q! 💯\n");

// ---------- mashq testlari: kunlik, mavzu, adaptiv, biologiya ----------
// Har javobdan keyin natija va izoh darhol chiqadi; ⬅️ ➡️ bilan istagan savolga o'tish mumkin.
// Holat: s:<uid> = { v, test, i, jv, ad? }
async function faolTest(env, uid) {
  const s = await kvGet(env, `s:${uid}`);
  return s && s.v === SESS_V && (s.ad || testTop(s.test)) ? s : null;
}

function savolKorinish(test, i, sess) {
  if (test.guruh) return grKorinish(test, i, sess);
  const q = test.savollar[i], a = sess.jv[i], n = test.savollar.length;
  const { togri, bosh } = natija(test, sess);
  const ok = togri_mi(q, a);
  const kb = a == null ? [q.v.map((_, k) => ({ text: HARFLAR[k], callback_data: `j:${i}:${k}` }))] : [];
  const yol = [];
  if (i > 0) yol.push({ text: "⬅️ Oldingi", callback_data: `g:${i - 1}` });
  if (i + 1 < n) yol.push({ text: "Keyingi ➡️", callback_data: `g:${i + 1}` });
  if (yol.length) kb.push(yol);
  if (!bosh.length || i + 1 === n) kb.push([{ text: "🏁 Natijani ko‘rish", callback_data: "fin" }]);
  if (a == null) kb.push([{ text: "⏹ To‘xtatish", callback_data: "stop" }]);
  return {
    text:
      `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${n} · ✅ ${togri}\n\n${savolTanasi(q)}` +
      (a == null ? "" : `\n\nSizning javobingiz: <b>${HARFLAR[a]}</b>\n` +
        (ok ? "✅ <b>To‘g‘ri!</b>" : `❌ <b>Noto‘g‘ri.</b> To‘g‘ri javob: <b>${HARFLAR[q.t]}) ${esc(q.v[q.t])}</b>`) +
        (q.i ? `\n💡 ${esc(q.i)}` : "")),
    reply_markup: { inline_keyboard: kb },
  };
}

async function savolKorsat(env, chat, msgId, uid, sess, i) {
  sess.i = i;
  await kvPut(env, `s:${uid}`, sess, sessTest(sess).guruh ? GR_TTL : SESS_TTL);
  return edit(env, chat, msgId, savolKorinish(sessTest(sess), i, sess));
}

async function testBoshla(env, chat, msgId, uid, testId) {
  const test = testTop(testId);
  if (!test || !test.savollar.length) return edit(env, chat, msgId, { text: "Bu test hozircha mavjud emas.", reply_markup: { inline_keyboard: [ORQAGA] } });
  if (test.imtihon) return imBoshla(env, chat, msgId, uid, test, 1);
  if (test.guruh) return grBoshla(env, chat, msgId, uid, test);
  return savolKorsat(env, chat, msgId, uid, { v: SESS_V, test: testId, i: 0, jv: [] }, 0);
}

async function javob(env, chat, msgId, uid, i, k, cbId) {
  const sess = await faolTest(env, uid);
  const q = sess && !sess.b && sessTest(sess).savollar[i];
  if (q?.v[k] && sessTest(sess).guruh) {
    // guruh testida to'g'ri javob aytilmaydi: belgilanadi va keyingi savolga o'tiladi, ⬅️ bilan qaytib o'zgartirsa bo'ladi
    sess.jv[i] = k;
    await bepulQosh(env, uid);
    tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: `${i + 1}-savol: ${HARFLAR[k]}` });
    return savolKorsat(env, chat, msgId, uid, sess, Math.min(i + 1, sessTest(sess).savollar.length - 1));
  }
  if (!q || sess.jv[i] != null || !q.v[k]) return tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: "Bu savol eskirgan" });
  sess.jv[i] = k;
  await bepulQosh(env, uid);
  tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: k === q.t ? "✅ To‘g‘ri!" : `❌ To‘g‘ri javob: ${HARFLAR[q.t]}` });
  return savolKorsat(env, chat, msgId, uid, sess, i);
}

async function otish(env, chat, msgId, uid, i) {
  const sess = await faolTest(env, uid);
  if (!sess || sess.b || !sessTest(sess).savollar[i]) return menyuniKorsat(env, chat, msgId, uid);
  return savolKorsat(env, chat, msgId, uid, sess, i);
}

async function davomEt(env, chat, msgId, from) {
  const sess = await faolTest(env, from.id);
  if (!sess) return menyuniKorsat(env, chat, msgId, from.id);
  if (sess.b) return imKorsat(env, chat, msgId, from, sess, sess.i);
  return savolKorsat(env, chat, msgId, from.id, sess, sess.i);
}

async function yakunla(env, chat, msgId, from, aniq) {
  const uid = from.id;
  const sess = await faolTest(env, uid);
  if (!sess || sess.b) return menyuniKorsat(env, chat, msgId, uid);
  const test = sessTest(sess);
  const { togri, xato, bosh } = natija(test, sess);
  if (bosh.length && !aniq) return edit(env, chat, msgId, {
    text: `🏁 <b>${esc(test.nomi)}</b>\n\nJavobsiz savollar: <b>${bosh.join(", ")}</b>\nTestni yakunlaysizmi?`,
    reply_markup: { inline_keyboard: [
      [{ text: `⬅️ ${bosh[0]}-savolga qaytish`, callback_data: `g:${bosh[0] - 1}` }],
      [{ text: "🏁 Ha, yakunlash", callback_data: "fin!" }]] },
  });
  if (test.guruh) return grYakunla(env, chat, msgId, from, test, sess);
  if (sess.ad) return adYakunla(env, chat, msgId, uid, sess);
  await env.KV.delete(`s:${uid}`);
  await hisob(env, uid, (x) => x.t++);
  const { foiz, baho, izoh, sertifikat } = await natijaYoz(env, from, test, togri, test.savollar.length);
  return edit(env, chat, msgId, {
    text: `🏁 <b>${esc(test.nomi)}</b>\n\nNatija: <b>${togri}/${test.savollar.length}</b> (${foiz}%) — ${baho}\n` + xatoMatni(xato, bosh) + izoh,
    reply_markup: { inline_keyboard: [
      ...sertifikat,
      ...(test.kunlik ? [sinash("kun", `Men bugungi kimyo testida ${togri}/${test.savollar.length} oldim. Sen nechta topasan?`)] : []),
      ...(test.kunlik && ((await kvGet(env, "es")) || {})[uid] == null ? [[{ text: "🔔 Ertaga eslatib qo‘y", callback_data: "es:1" }]] : []),
      [{ text: "🔁 Qayta yechish", callback_data: `t:${test.id}` }, ...ORQAGA]] },
  });
}

// Natijani saqlaydi (kunlik va haftalik testlar). Reytingga faqat birinchi urinish kiradi.
async function natijaYoz(env, from, test, togri, jami) {
  const uid = from.id;
  const foiz = Math.round((togri / jami) * 100);
  const u = await foydalanuvchi(env, from);
  const oldingi = u.natijalar[test.id];
  if (!oldingi || foiz > oldingi.foiz) u.natijalar[test.id] = { ball: togri, jami, foiz, sana: bugun(), nomi: test.nomi };
  await kvPut(env, `u:${uid}`, u);
  if (!oldingi) {
    const hk = `r:${haftaKaliti()}`;
    const r = (await kvGet(env, hk)) || {};
    const e = r[uid] || { ism: u.ism, ball: 0, test: 0 };
    e.ism = u.ism;
    e.ball += togri;
    e.test += 1;
    r[uid] = e;
    await kvPut(env, hk, r, 60 * 86400);
  }
  return {
    foiz,
    baho: bahoMatni(foiz),
    izoh: (oldingi ? "\nℹ️ Reytingga faqat birinchi urinish kiradi." : "\n🏆 Ballaringiz haftalik reytingga qo‘shildi.") +
      (!test.kunlik && foiz < SERT_FOIZ ? `\n🎓 Sertifikat uchun kamida ${SERT_FOIZ}% kerak.` : ""),
    sertifikat: !test.kunlik && foiz >= SERT_FOIZ ? [[{ text: "🎓 Sertifikat olish", callback_data: `c:${test.id}` }]] : [],
  };
}
const bahoMatni = (foiz) => (foiz >= 90 ? "🏆 A’lo!" : foiz >= SERT_FOIZ ? "🔥 Juda yaxshi!" : foiz >= 60 ? "👍 Yaxshi" : "📖 Yana mashq qiling");

// ---------- guruh testi: o'qituvchi havolasini guruhga tashlaydi (testlar/guruh/*.json) ----------
// Havola: t.me/<bot>?start=gr-<nom>. O'quvchi ism-familiyasini yozadi, savollarni yechadi; to'g'ri javob va yechimlar
// yakunlagach ochiladi. Istagancha qayta ishlash mumkin (Najmiddin, 2026-12-30): jadvalda oxirgi natija va necha marta
// ishlagani turadi. Reytingga kirmaydi.
// Natijalar: gt:<test id> = { uid: { ism, user, togri, jami, jv, b, t, n (necha marta), old: [{ togri, t }] (avvalgilari) } }. Adminga bitta jadval xabari boradi va
// har yangi natijada yangilanadi (gx:<test id>); /natija — jadvalni qaytadan yuboradi.
const GR_TTL = 3 * 86400;
const adminmi = (env, uid) => !!env.ADMIN_ID && String(uid) === String(env.ADMIN_ID);

const grMarta = (x) => ((x.n || 1) > 1 ? ` · <b>${x.n} marta</b>` : "");

async function grKirish(env, chat, msgId, uid, id) {
  const test = testTop(id);
  if (!test?.guruh) return menyuniKorsat(env, chat, msgId, uid);
  const f = await faolTest(env, uid);
  const n = ((await kvGet(env, `gt:${id}`)) || {})[uid];
  const kb = [];
  if (f?.test === id) kb.push(DAVOM);
  else kb.push([{ text: n ? "🔁 Qayta ishlash" : "▶️ Boshlash", callback_data: `t:${id}` }]);
  if (n) kb.push([{ text: "🔍 Javob va yechimlar", callback_data: `gy:${id}` }]);
  if (adminmi(env, uid)) kb.push([{ text: "📊 O‘quvchilar natijasi", callback_data: `gn:${id}` }]);
  return edit(env, chat, msgId, {
    text: `<b>${esc(test.nomi)}</b>\n${esc(test.mavzu)}\n\n` +
      (n ? `✅ Siz bu testni topshirgansiz: <b>${n.togri}/${n.jami}</b> (${Math.round((n.togri / n.jami) * 100)}%)${grMarta(n)}\nQayta ishlasangiz, natijangiz yangisiga almashadi.` :
        `📝 ${test.savollar.length} ta savol, vaqt cheklanmagan.\nJavobni o‘zgartirish mumkin. To‘g‘ri javob va yechimlar testni yakunlagach ochiladi. Testni qayta ishlash ham mumkin, natijani o‘qituvchi ham ko‘radi.`),
    reply_markup: { inline_keyboard: [...kb, ORQAGA] },
  });
}

async function grBoshla(env, chat, msgId, uid, test) {
  const f = await faolTest(env, uid);
  if (f?.test === test.id) return savolKorsat(env, chat, msgId, uid, f, f.i);
  const u = await kvGet(env, `u:${uid}`);
  if (!u?.toliqIsm && !adminmi(env, uid)) {
    await kvPut(env, `w:${uid}`, { kut: "ism", test: test.id }, 86400);
    return edit(env, chat, msgId, { text: "✍️ Avval <b>familiya va ismingizni</b> yozib yuboring, o‘qituvchi natijangizni shu nom bilan ko‘radi.\nMasalan: <i>Aliyev Jasur</i>" });
  }
  return savolKorsat(env, chat, msgId, uid, { v: SESS_V, test: test.id, i: 0, jv: [], bv: Date.now() }, 0);
}

function grKorinish(test, i, sess) {
  const q = test.savollar[i], a = sess.jv[i], n = test.savollar.length;
  const { bosh } = natija(test, sess);
  const yol = [];
  if (i > 0) yol.push({ text: "⬅️ Oldingi", callback_data: `g:${i - 1}` });
  if (i + 1 < n) yol.push({ text: "Keyingi ➡️", callback_data: `g:${i + 1}` });
  return {
    text: `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${n} · javob berildi: ${n - bosh.length}\n\n${savolTanasi(q)}` +
      (a == null ? "" : `\n\nBelgilangan javob: <b>${HARFLAR[a]}</b>`),
    reply_markup: { inline_keyboard: [
      q.v.map((_, k) => ({ text: a === k ? `✅ ${HARFLAR[k]}` : HARFLAR[k], callback_data: `j:${i}:${k}` })),
      yol, ...(!bosh.length || i + 1 === n ? [[{ text: "🏁 Testni yakunlash", callback_data: "fin" }]] : [])] },
  };
}

async function grYakunla(env, chat, msgId, from, test, sess) {
  const uid = from.id, jami = test.savollar.length;
  const { togri, xato, bosh } = natija(test, sess);
  const foiz = Math.round((togri / jami) * 100);
  const u = await foydalanuvchi(env, from);
  const g = (await kvGet(env, `gt:${test.id}`)) || {};
  const e = g[uid];
  g[uid] = { ism: u.toliqIsm || u.ism, user: from.username || "", togri, jami, jv: sess.jv, b: sess.bv, t: Date.now(),
    ...(e && { n: (e.n || 1) + 1, old: [...(e.old || []), { togri: e.togri, t: e.t }] }) };
  await kvPut(env, `gt:${test.id}`, g);
  u.natijalar[test.id] = { ball: togri, jami, foiz, sana: bugun(), nomi: test.nomi };
  await kvPut(env, `u:${uid}`, u);
  await env.KV.delete(`s:${uid}`);
  await hisob(env, uid, (x) => x.t++);
  await edit(env, chat, msgId, {
    text: `🏁 <b>${esc(test.nomi)}</b>\n\nNatija: <b>${togri}/${jami}</b> (${foiz}%) — ${bahoMatni(foiz)}\n` + xatoMatni(xato, bosh) +
      "\nHar bir savolning to‘g‘ri javobi va yechimini pastdagi tugmadan ko‘ring.",
    reply_markup: { inline_keyboard: [[{ text: "🔍 Javob va yechimlar", callback_data: `gy:${test.id}` }], [{ text: "🔁 Qayta ishlash", callback_data: `t:${test.id}` }], ORQAGA] },
  });
  if (env.ADMIN_ID && !adminmi(env, uid)) await grAdminga(env, test);
}

// O'qituvchi uchun jadval: ball bo'yicha o'quvchilar va eng ko'p xato qilingan savollar (admin o'zi hisobga kirmaydi)
async function grJadval(env, test) {
  const g = (await kvGet(env, `gt:${test.id}`)) || {};
  const r = Object.entries(g).filter(([id]) => !adminmi(env, id)).map(([, x]) => x).sort((a, b) => b.togri - a.togri || (a.t - a.b) - (b.t - b.b));
  if (!r.length) return `📊 <b>${esc(test.nomi)}</b>\n\nHali hech kim topshirmadi.`;
  const xatolar = test.savollar.map((q, n) => [n + 1, r.filter((x) => !togri_mi(q, x.jv[n])).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
  const orta = r.reduce((s, x) => s + x.togri, 0) / r.length;
  return `📊 <b>${esc(test.nomi)}</b>\nTopshirdi: <b>${r.length}</b> ta o‘quvchi · o‘rtacha ${orta.toFixed(1).replace(".", ",")}/${test.savollar.length}\n` +
    (xatolar.length ? `Eng ko‘p xato: ${xatolar.slice(0, 5).map(([n, k]) => `${n}-savol (${k} ta)`).join(", ")}\n` : "") + "\n" +
    r.map((x, n) => {
      const { xato, bosh } = natija(test, x);
      return `${n + 1}. <b>${esc(x.ism)}</b>${x.user ? ` (@${esc(x.user)})` : ""} — <b>${x.togri}/${x.jami}</b>, ${Math.max(1, Math.round((x.t - x.b) / 60000))} daq${grMarta(x)}` +
        (xato.length ? ` · xato: ${xato.join(", ")}` : "") + (bosh.length ? ` · javobsiz: ${bosh.join(", ")}` : "");
    }).join("\n");
}

async function grAdminga(env, test) {
  const [bir, ...qolgan] = bolakla(await grJadval(env, test), 3800);
  const m = { text: bir + (qolgan.length ? "\n… to‘liq ro‘yxat: /natija" : "") };
  const eski = await env.KV.get(`gx:${test.id}`);
  if (eski) {
    const r = await edit(env, env.ADMIN_ID, Number(eski), m);
    if (r?.ok || /not modified/.test(r?.description || "")) return;
  }
  const r = await edit(env, env.ADMIN_ID, null, m);
  if (r?.ok) await env.KV.put(`gx:${test.id}`, String(r.result.message_id));
}

async function grNatija(env, chat, test) {
  if (!test) return edit(env, chat, null, { text: "Guruh testi hali yo‘q." });
  for (const b of bolakla(await grJadval(env, test), 3800)) await edit(env, chat, null, { text: b });
}

// Topshirilgan testning javob va yechimlari: gy:<id> — jadval, gy:<id>:<n> — savol
async function grYechim(env, chat, msgId, uid, id, x) {
  const test = testTop(id);
  const n = test && ((await kvGet(env, `gt:${id}`)) || {})[uid];
  if (!n) return grKirish(env, chat, msgId, uid, id);
  const jami = test.savollar.length;
  if (x == null) return edit(env, chat, msgId, {
    text: `🔍 <b>${esc(test.nomi)}</b>\nNatija: <b>${n.togri}/${n.jami}</b>. Yechimini ko‘rish uchun savolni tanlang:`,
    reply_markup: { inline_keyboard: [...raqamlar(0, jami, (k) => `${togri_mi(test.savollar[k], n.jv[k]) ? "✅" : "❌"} ${k + 1}`, (k) => `gy:${id}:${k}`), ORQAGA] },
  });
  const i = Math.min(Math.max(Number(x) || 0, 0), jami - 1), q = test.savollar[i];
  const yol = [{ text: `🔢 ${i + 1}/${jami}`, callback_data: `gy:${id}` }];
  if (i > 0) yol.unshift({ text: "⬅️ Oldingi", callback_data: `gy:${id}:${i - 1}` });
  if (i + 1 < jami) yol.push({ text: "Keyingi ➡️", callback_data: `gy:${id}:${i + 1}` });
  return edit(env, chat, msgId, {
    text: `<b>${esc(test.nomi)}</b>\nSavol ${i + 1}/${jami}\n\n${savolTanasi(q)}\n\nSizning javobingiz: <b>${javobMatni(q, n.jv[i])}</b> ${togri_mi(q, n.jv[i]) ? "✅" : "❌"}\n` +
      `To‘g‘ri javob: <b>${kalitMatni(q)}</b>\n\n💡 ${esc(q.i)}`,
    reply_markup: { inline_keyboard: [yol] },
  });
}

// ---------- imtihon: 43 savollik yaxlit test (milliy sertifikat variantlari, haftalik kimyo testi, V-02) ----------
// 1-qism: 1–40-savollar, 100 daqiqa. 2-qism: 41–43 (yozma ish), 80 daqiqa — jami 180 daqiqa, haqiqiy imtihondagidek.
// Test davomida to'g'ri javob ko'rsatilmaydi, javobni o'zgartirish mumkin; vaqt tugasa test o'zi yakunlanadi.
// Holat: s:<uid> = { v, test, qism, b (boshlangan vaqt, ms), i, jv, x (ekrandagi xabar), d (undagi hujjat), og (ogohlantirildi) }
// Tugagan imtihon (javob va yechimlarni ko'rish uchun): o:<uid> = { test, jv, q1, q2, bh (yozma ishga o'z bahosi) }
const QISM_DAQ = { 1: 100, 2: 80 };
const OGOH_DAQ = 10;
const NATIJA_TTL = 14 * 86400;
const BH_BELGI = ["❌", "➖", "✅"];
const yozmaDan = (test) => test.savollar.findIndex((q) => q.tur === "y");
const qismOraliq = (test, qism) => (qism === 1 ? [0, yozmaDan(test)] : [yozmaDan(test), test.savollar.length]);
const imMuddat = (sess) => sess.b + QISM_DAQ[sess.qism] * 60000;
const imTugadi = (sess) => Date.now() >= imMuddat(sess);
const soat = (ms) => tashkent(new Date(ms)).toISOString().slice(11, 16);
function davomiylik(ms) {
  const d = Math.max(1, Math.ceil(ms / 60000));
  return d >= 60 ? `${Math.floor(d / 60)} soat${d % 60 ? ` ${d % 60} daqiqa` : ""}` : `${d} daqiqa`;
}

async function imKirish(env, chat, msgId, uid, id) {
  const t = testTop(id);
  if (!t?.imtihon) return milliyBolim(env, chat, msgId);
  const f = await faolTest(env, uid);
  const o = await kvGet(env, `o:${uid}`);
  const y = yozmaDan(t), n = t.savollar.length, soni = (f_) => t.savollar.filter(f_).length;
  const kb = [];
  if (f?.b && f.test === id && !imTugadi(f)) kb.push(DAVOM);
  kb.push([{ text: `▶️ Boshlash (1–${y}, ${QISM_DAQ[1]} daqiqa)`, callback_data: `t:${id}` }]);
  if (o?.test === id && o.q1 && !o.q2) kb.push([{ text: `✍️ Davomi: ${y + 1}–${n} (${QISM_DAQ[2]} daqiqa)`, callback_data: `e2:${id}` }]);
  if (o?.test === id) kb.push([{ text: "🔍 Oxirgi urinish: javob va yechimlar", callback_data: `er:${id}` }]);
  kb.push([t.yil ? { text: `⬅️ ${t.yil}-yil`, callback_data: `msy:${t.yil}` } : t.milliy ? { text: "⬅️ Variantlar", callback_data: "ms" } : { text: "⬅️ Haftalik testlar", callback_data: "hft" }, ...ORQAGA]);
  return edit(env, chat, msgId, {
    text:
      `<b>${esc(t.nomi)}</b>\n` + (t.mavzu ? `${esc(t.mavzu)}\n` : "") +
      `\n📝 Jami <b>${n} ta savol, ${davomiylik((QISM_DAQ[1] + QISM_DAQ[2]) * 60000)}</b>:\n` +
      `▫️ <b>1–${y}-savollar</b> — ${QISM_DAQ[1]} daqiqa (${soni((q) => !q.tur || q.tur === "m")} ta test, ${soni((q) => q.tur === "o")} ta ochiq savol)\n` +
      `▫️ <b>${y + 1}–${n}-savollar</b>, yozma ish — ${QISM_DAQ[2]} daqiqa\n` +
      (t.izoh ? `\nℹ️ ${esc(t.izoh)}\n` : "") +
      "\nSavollar orasida oldinga va orqaga o‘tishingiz, javobni o‘zgartirishingiz mumkin. To‘g‘ri javob va yechimlar test tugagach ochiladi. Vaqt «Boshlash» bosilishi bilan ketadi.",
    reply_markup: { inline_keyboard: kb },
  });
}

async function imBoshla(env, chat, msgId, uid, test, qism) {
  const [i] = qismOraliq(test, qism);
  return imKorsat(env, chat, msgId, { id: uid }, { v: SESS_V, test: test.id, qism, b: Date.now(), i, jv: [] }, i);
}

// Tugmalardagi belgi: eski urinish xabaridagi tugma yangi urinishga ta'sir qilmasin
const imBelgi = (sess) => (sess.b % 1679616).toString(36);

function imKorinish(test, sess, i) {
  const q = test.savollar[i], a = sess.jv[i], z = imBelgi(sess);
  const [dan, gacha] = qismOraliq(test, sess.qism);
  const belgi = (k, bor) => (bor ? `✅ ${HARFLAR[k]}` : HARFLAR[k]);
  const kb = [];
  if (q.tur === "m") q.chap.forEach((_, n) => kb.push(q.ong.map((__, k) => ({ text: a?.[n] === k ? `✅ ${n + 1}${HARFLAR[k]}` : `${n + 1}${HARFLAR[k]}`, callback_data: `ej:${z}:${i}:${n * 10 + k}` }))));
  else if (!q.tur) kb.push(q.v.map((_, k) => ({ text: belgi(k, a === k), callback_data: `ej:${z}:${i}:${k}` })));
  const yol = [{ text: `🔢 ${i + 1}/${gacha}`, callback_data: `eh:${z}` }];
  if (i > dan) yol.unshift({ text: "⬅️ Oldingi", callback_data: `eg:${z}:${i - 1}` });
  if (i + 1 < gacha) yol.push({ text: "Keyingi ➡️", callback_data: `eg:${z}:${i + 1}` });
  kb.push(yol, [{ text: "🏁 Yakunlash", callback_data: `ef:${z}` }]);
  const n = q.tur === "o" ? ochiqKalit(q).length : 0;
  return {
    ...(q.pdf ? { document: q.pdf, ekranda: sess.d } : {}),
    text:
      `<b>${esc(test.nomi)}</b>\n⏳ ${davomiylik(imMuddat(sess) - Date.now())} qoldi (${soat(imMuddat(sess))} gacha)\n\n${savolTanasi(q)}` +
      (q.tur === "o" ? (a != null ? `\n✏️ Javobingiz: <b>${esc(a)}</b>. O‘zgartirish uchun yangisini yozib yuboring.` :
        n > 1 ? `\n✏️ Javobni yozib yuboring: ${n} ta son, savoldagi tartibda, orasida bo‘sh joy bilan.` : "\n✏️ Javobni son qilib yozib yuboring.") : "") +
      (q.tur === "m" ? `\n\nHar bir qatorga mos harfni bosing. Belgilandi: <b>${javobMatni(q, a || [])}</b>` : "") +
      (q.tur === "y" ? "\n📓 Daftaringizda to‘liq yeching. Yechimlar qism yakunlangach ochiladi." : ""),
    reply_markup: { inline_keyboard: kb },
  };
}

async function imKorsat(env, chat, msgId, from, sess, i) {
  const test = testTop(sess.test);
  if (imTugadi(sess)) return imYakunla(env, chat, msgId, from, sess, true);
  const [dan, gacha] = qismOraliq(test, sess.qism);
  sess.i = Math.min(Math.max(i, dan), gacha - 1);
  if (msgId !== sess.x) sess.d = null;
  const r = await edit(env, chat, msgId, imKorinish(test, sess, sess.i));
  sess.x = r?.result?.message_id || msgId || null;
  sess.d = test.savollar[sess.i].pdf || null;
  await kvPut(env, `s:${from.id}`, sess, SESS_TTL);
  return r;
}

async function imSess(env, uid, z) {
  const sess = await faolTest(env, uid);
  return sess?.b && imBelgi(sess) === z ? sess : null;
}

async function imJavob(env, chat, msgId, from, d, cbId) {
  const [, z, i_, k_] = d.split(":");
  const i = Number(i_), k = Number(k_);
  const sess = await imSess(env, from.id, z);
  const q = sess && testTop(sess.test).savollar[i];
  if (!q || q.tur === "o" || q.tur === "y") return tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: "Bu test tugagan" });
  if (imTugadi(sess)) {
    tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: "⏰ Vaqt tugadi" });
    return imYakunla(env, chat, msgId, from, sess, true);
  }
  if (q.tur === "m") (sess.jv[i] = sess.jv[i] || [])[Math.floor(k / 10)] = k % 10;
  else sess.jv[i] = k;
  tg(env, "answerCallbackQuery", { callback_query_id: cbId, text: `${i + 1}-savol: ${q.tur === "m" ? javobMatni(q, sess.jv[i]) : HARFLAR[k]}` });
  // belgilangach keyingi savolga o'tadi; xato bosilsa ⬅️ bilan qaytib o'zgartirish mumkin
  const gacha = qismOraliq(testTop(sess.test), sess.qism)[1];
  return imKorsat(env, chat, msgId, from, sess, javobBor(q, sess.jv[i]) && i + 1 < gacha ? i + 1 : i);
}

// O'quvchi yozgan matn: ochiq savol javobi. Imtihon ketmayotgan bo'lsa false (oddiy menyu chiqadi).
async function imMatn(env, chat, from, text) {
  const sess = await faolTest(env, from.id);
  if (!sess?.b) return false;
  if (imTugadi(sess)) { await imYakunla(env, chat, null, from, sess, true); return true; }
  const test = testTop(sess.test), i = sess.i, q = test.savollar[i];
  const xabar = (t) => edit(env, chat, null, { text: t, reply_markup: { inline_keyboard: [DAVOM] } });
  if (q.tur !== "o") {
    await xabar(q.tur === "y" ? "📓 Yozma ishni daftarda yeching, bot uni tekshira olmaydi. Yakunlagach, to‘liq yechim ochiladi." : "Bu savolga javobni tugma bilan belgilang.");
    return true;
  }
  const n = ochiqKalit(q).length;
  if (sonlar(text).length !== n) {
    await edit(env, chat, null, { text: n > 1 ? `Javobda ${n} ta son bo‘lishi kerak, savoldagi tartibda. Qayta yozing.` : "Javobni bitta son qilib yozing, masalan: <b>4,48</b>" });
    return true;
  }
  sess.jv[i] = text.slice(0, 60);
  if (sess.x) await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: sess.x, reply_markup: { inline_keyboard: [] } });
  await imKorsat(env, chat, null, from, sess, i + 1);
  return true;
}

async function imYakunla(env, chat, msgId, from, sess, vaqtTugadi) {
  const uid = from.id, test = testTop(sess.test);
  const [dan, gacha] = qismOraliq(test, sess.qism);
  await env.KV.delete(`s:${uid}`);
  await hisob(env, uid, (x) => x.t++);
  const eski = await kvGet(env, `o:${uid}`);
  const o = eski?.test === test.id && sess.qism === 2 ? { ...eski, q2: 1, bh: [] } : { test: test.id, jv: sess.jv, bh: [], [`q${sess.qism}`]: 1 };
  await kvPut(env, `o:${uid}`, o, NATIJA_TTL);
  const bosh = vaqtTugadi ? "⏰ <b>Vaqt tugadi.</b>\n\n" : "";
  if (sess.qism === 2) return edit(env, chat, msgId, {
    text: `🏁 <b>${esc(test.nomi)}</b>\n${bosh || "\n"}Yozma ish tugadi. Endi daftaringizdagi yechimni to‘liq yechim bilan solishtirib, o‘zingizni baholang.`,
    reply_markup: { inline_keyboard: [[{ text: `🔍 ${dan + 1}-savol yechimi`, callback_data: `eo:${test.id}:${dan}` }], ORQAGA] },
  });

  const qs = test.savollar.slice(dan, gacha);
  const jami = qs.filter(kalitli).length;
  const togri = qs.filter((q, n) => togri_mi(q, sess.jv[n])).length;
  const foiz = Math.round((togri / jami) * 100);
  const yoz = test.milliy ? { baho: bahoMatni(foiz), izoh: "", sertifikat: [] } : await natijaYoz(env, from, test, togri, jami);
  return edit(env, chat, msgId, {
    text:
      `🏁 <b>${esc(test.nomi)}</b>\n${bosh || "\n"}📋 <b>Javoblar varaqangiz</b>\n${imVaraq(test, sess.jv)}\n\n` +
      `1–${gacha}-savollar: <b>${togri}/${jami}</b> (${foiz}%) — ${yoz.baho}\n` +
      `⏱ Sarflangan vaqt: ${davomiylik(Math.min(Date.now(), imMuddat(sess)) - sess.b)}` + (yoz.izoh ? `\n${yoz.izoh}` : "") +
      `\n\n✍️ Endi 2-qism: <b>${gacha + 1}–${test.savollar.length}-savollar</b> (yozma ish), ${QISM_DAQ[2]} daqiqa.`,
    reply_markup: { inline_keyboard: [
      [{ text: `▶️ Davom etish: ${gacha + 1}–${test.savollar.length}-savollar`, callback_data: `e2:${test.id}` }],
      [{ text: "🔍 Javob va yechimlar", callback_data: `er:${test.id}` }],
      ...yoz.sertifikat,
      [{ text: "🔁 Qayta yechish", callback_data: `t:${test.id}` }, ...ORQAGA]] },
  });
}

function imVaraq(test, jv) {
  const qs = test.savollar.slice(0, yozmaDan(test));
  const belgi = (q, n) => (jv[n] == null ? "" : !kalitli(q) ? "" : togri_mi(q, jv[n]) ? "✅" : "❌");
  const harf = qs.map((q, n) => n).filter((n) => !qs[n].tur);
  const qator = [];
  for (let k = 0; k < harf.length; k += 5) qator.push(harf.slice(k, k + 5).map((n) => `${n + 1}.${jv[n] == null ? "—" : HARFLAR[jv[n]]}${belgi(qs[n], n)}`).join("  "));
  const qolgan = qs.map((q, n) => n).filter((n) => qs[n].tur).map((n) => `${n + 1}. ${esc(javobMatni(qs[n], jv[n]))} ${belgi(qs[n], n)}`);
  return `<code>${[...qator, ...qolgan].join("\n")}</code>`;
}

// Savollar jadvali: davom etayotgan testda (javob berilganlari ✅) va tugaganda (✅/❌)
const raqamlar = (dan, gacha, matn, cb) => {
  const kb = [];
  for (let n = dan; n < gacha; n += 5) kb.push(Array.from({ length: Math.min(5, gacha - n) }, (_, k) => ({ text: matn(n + k), callback_data: cb(n + k) })));
  return kb;
};

async function imTugma(env, chat, mid, from, d) {
  const uid = from.id;
  const [tur, z, x, bh] = d.split(":");
  if (tur === "e2") {
    const t = testTop(z);
    return t?.imtihon ? imBoshla(env, chat, mid, uid, t, 2) : milliyBolim(env, chat, mid);
  }
  if ("eg eh ef en".includes(tur)) {
    const sess = await imSess(env, uid, z);
    if (!sess) return edit(env, chat, null, { text: "Bu test tugagan yoki yangisi boshlangan.", reply_markup: { inline_keyboard: [(await faolTest(env, uid)) ? DAVOM : ORQAGA] } });
    const test = testTop(sess.test);
    if (imTugadi(sess)) return imYakunla(env, chat, mid, from, sess, true);
    if (tur === "eg") return imKorsat(env, chat, mid, from, sess, Number(x));
    if (tur === "en") return imYakunla(env, chat, mid, from, sess, false);
    const [dan, gacha] = qismOraliq(test, sess.qism);
    const bosh = test.savollar.map((q, n) => n).slice(dan, gacha).filter((n) => !javobBor(test.savollar[n], sess.jv[n])).map((n) => n + 1);
    const vaqt = `⏳ ${davomiylik(imMuddat(sess) - Date.now())} qoldi (${soat(imMuddat(sess))} gacha)`;
    const qayt = { text: "⬅️ Savolga qaytish", callback_data: `eg:${z}:${sess.i}` };
    const yoz = sess.qism === 2;
    if (tur === "eh") return edit(env, chat, mid, {
      text: `<b>${esc(test.nomi)}</b>\n${vaqt}\n\n` + (yoz ? "" : `Javob berilgan: <b>${gacha - dan - bosh.length}/${gacha - dan}</b>\n`) + "Istagan savolga o‘ting:",
      reply_markup: { inline_keyboard: [...raqamlar(dan, gacha, (n) => (javobBor(test.savollar[n], sess.jv[n]) ? `✅ ${n + 1}` : `${n + 1}`), (n) => `eg:${z}:${n}`), [qayt], [{ text: "🏁 Yakunlash", callback_data: `ef:${z}` }]] },
    });
    return edit(env, chat, mid, {
      text: `🏁 <b>Testni yakunlaysizmi?</b>\n${vaqt}\n\n` + (yoz ? "Yakunlagach, to‘liq yechimlar ochiladi." :
        bosh.length ? `Javobsiz savollar (${bosh.length} ta): <b>${bosh.join(", ")}</b>` : "Hamma savolga javob berilgan. Yakunlagach, javoblarni o‘zgartirib bo‘lmaydi."),
      reply_markup: { inline_keyboard: [[bosh.length && !yoz ? { text: `⬅️ ${bosh[0]}-savolga o‘tish`, callback_data: `eg:${z}:${bosh[0] - 1}` } : qayt], [{ text: "🏁 Ha, yakunlash", callback_data: `en:${z}` }]] },
    });
  }

  // ---- tugagan imtihon: javob va yechimlar ----
  const o = await kvGet(env, `o:${uid}`);
  const test = o && testTop(o.test);
  if (!test || test.id !== z) return edit(env, chat, null, { text: "Bu urinish natijasi saqlanmagan. Testni qayta yeching.", reply_markup: { inline_keyboard: [[{ text: "▶️ Testga o‘tish", callback_data: `msb:${z}` }], ORQAGA] } });
  const y = yozmaDan(test), n = test.savollar.length;
  const dan = o.q1 ? 0 : y, gacha = o.q2 ? n : y;
  const i = Math.min(Math.max(Number(x) || 0, dan), gacha - 1);
  const q = test.savollar[i];
  if (tur === "er") return edit(env, chat, mid, {
    text: `🔍 <b>${esc(test.nomi)}</b>\nJavob va yechimlar. Savolni tanlang:`,
    reply_markup: { inline_keyboard: [
      ...raqamlar(dan, gacha, (k) => {
        const s = test.savollar[k];
        return `${s.tur === "y" ? (o.bh[k] == null ? "" : BH_BELGI[o.bh[k]]) : !kalitli(s) ? "" : togri_mi(s, o.jv[k]) ? "✅" : "❌"} ${k + 1}`.trim();
      }, (k) => `eo:${test.id}:${k}`),
      ...(o.q2 ? [] : [[{ text: `✍️ Davomi: ${y + 1}–${n}-savollar`, callback_data: `e2:${test.id}` }]]),
      [{ text: "⬅️ Test haqida", callback_data: `msb:${test.id}` }, ...ORQAGA]] },
  });
  if (tur === "eo") {
    const yol = [{ text: `🔢 ${i + 1}/${gacha}`, callback_data: `er:${test.id}` }];
    if (i > dan) yol.unshift({ text: "⬅️ Oldingi", callback_data: `eo:${test.id}:${i - 1}` });
    if (i + 1 < gacha) yol.push({ text: "Keyingi ➡️", callback_data: `eo:${test.id}:${i + 1}` });
    return edit(env, chat, mid, {
      ...(q.pdf ? { document: q.pdf } : {}),
      text: `<b>${esc(test.nomi)}</b>\n\n${savolTanasi(q)}` +
        (q.tur === "y" ? "" : `\n\nSizning javobingiz: <b>${esc(javobMatni(q, o.jv[i]))}</b> ${kalitli(q) ? (togri_mi(q, o.jv[i]) ? "✅" : "❌") : ""}\n` +
          (kalitli(q) ? `To‘g‘ri javob: <b>${esc(kalitMatni(q))}</b>` : "ℹ️ Bu savolning kaliti yo‘q.")),
      reply_markup: { inline_keyboard: [...(q.y || q.i ? [[{ text: "📖 To‘liq yechim", callback_data: `ey:${test.id}:${i}` }]] : []), yol] },
    });
  }
  if (tur === "ey") {
    const matn = (q.y || q.i || "Yechim hozircha qo‘shilmagan.") + (q.b ? `\n\n📏 Baholash\n${q.b}` : "");
    const qism = bolakla(matn, 3500);
    for (const [k, b] of qism.entries()) await tg(env, "sendMessage", {
      chat_id: chat, parse_mode: "HTML", protect_content: true, disable_web_page_preview: true,
      text: (k ? "" : `📖 <b>${esc(test.qisqa || test.nomi)} · ${esc(q.teg || `${i + 1}-savol`)}</b>\n` + (kalitli(q) ? `Javob: <b>${esc(kalitMatni(q))}</b>\n` : "") + "\n") + esc(b) +
        (q.tur === "y" && k + 1 === qism.length ? "\n\n<b>O‘zingizni baholang:</b>" : ""),
      ...(q.tur === "y" && k + 1 === qism.length ? { reply_markup: { inline_keyboard: [
        [{ text: "✅ Yechdim", callback_data: `eb:${test.id}:${i}:2` }, { text: "➖ Qisman", callback_data: `eb:${test.id}:${i}:1` }, { text: "❌ Yecholmadim", callback_data: `eb:${test.id}:${i}:0` }]] } } : {}),
    });
    return;
  }
  if (tur !== "eb" || !BH_BELGI[bh]) return;
  o.bh[i] = Number(bh);
  await kvPut(env, `o:${uid}`, o, NATIJA_TTL);
  await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: mid, reply_markup: { inline_keyboard: [[{ text: `Bahoyingiz: ${BH_BELGI[bh]}`, callback_data: `er:${test.id}` }]] } });
  if (i + 1 < n) return imTugma(env, chat, null, from, `eo:${test.id}:${i + 1}`);
  const bir = test.savollar.slice(0, y);
  return edit(env, chat, null, {
    text: `🏁 <b>${esc(test.nomi)}</b>\nTest to‘liq yakunlandi.\n\n` +
      (o.q1 ? `1–${y}-savollar: <b>${bir.filter((s, k) => togri_mi(s, o.jv[k])).length}/${bir.filter(kalitli).length}</b>\n` : "") +
      test.savollar.slice(y).map((s, k) => `${o.bh[y + k] == null ? "▫️" : BH_BELGI[o.bh[y + k]]} ${y + k + 1}-savol (yozma ish)`).join("\n") +
      "\n\n👉 @kimyo_noldann — har kuni yangi testlar",
    reply_markup: { inline_keyboard: [
      [{ text: "🔍 Javob va yechimlar", callback_data: `er:${test.id}` }],
      [test.milliy ? { text: "🏛 Boshqa variant", callback_data: "ms" } : { text: "🗓 Haftalik testlar", callback_data: "hft" }, ...ORQAGA]] },
  });
}

// Uzun matnni qator chegarasida bo'ladi (Telegram xabari 4096 belgigacha)
function bolakla(matn, max) {
  const out = [];
  while (matn.length > max) {
    const k = matn.lastIndexOf("\n", max);
    const j = k > max / 2 ? k : max;
    out.push(matn.slice(0, j));
    matn = matn.slice(j).replace(/^\n+/, "");
  }
  return [...out, matn];
}

// Vaqt nazorati: tugashiga 10 daqiqa qolganda ogohlantiradi, tugaganda testni yakunlaydi
async function imVaqt(env, uid) {
  const sess = await faolTest(env, uid);
  if (!sess?.b) return;
  const from = { id: Number(uid) };
  if (imTugadi(sess)) {
    if (sess.x) await tg(env, "editMessageReplyMarkup", { chat_id: from.id, message_id: sess.x, reply_markup: { inline_keyboard: [] } });
    return imYakunla(env, from.id, null, from, sess, true);
  }
  if (sess.og || imMuddat(sess) - Date.now() > OGOH_DAQ * 60000) return;
  sess.og = 1;
  await kvPut(env, `s:${uid}`, sess, SESS_TTL);
  return edit(env, from.id, null, { text: `⏰ Test tugashiga <b>${davomiylik(imMuddat(sess) - Date.now())}</b> qoldi.` });
}

// ---------- milliy sertifikat variantlari ----------
async function milliyBolim(env, chat, msgId) {
  const yilli = MILLIY().filter((t) => t.yil);
  const yillar = [...new Set(yilli.map((t) => t.yil))].sort((a, b) => b - a);
  return edit(env, chat, msgId, {
    text:
      "🏛 <b>Imtihon testlari</b>\n\n" +
      `<b>${yilli.length} ta to‘liq variant</b>, har biri 43 ta savol va 3 soat: avval 1–40-savollar (${QISM_DAQ[1]} daqiqa), keyin 41, 42, 43 (${QISM_DAQ[2]} daqiqa).\n\n` +
      "1–35-savollar 2023–2026-yillardagi imtihon variantlaridan. Test tugagach hamma savolning javobi va to‘liq yechimi ochiladi.\n\n🗓 Haftalik testda " + SERT_FOIZ + "% va undan yuqori natijaga ismingiz yozilgan sertifikat beriladi.",
    reply_markup: { inline_keyboard: [
      [{ text: "🗓 Haftalik testlar", callback_data: "hft" }],
      ...yillar.map((y) => [{ text: `📅 ${y}-yil (${yilli.filter((t) => t.yil === y).length} ta variant)`, callback_data: `msy:${y}` }]),
      ...MILLIY().filter((t) => !t.yil).map((t) => [{ text: t.nomi, callback_data: `msb:${t.id}` }]),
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

function adReja(p, g, mavzular, N = AD_SONI) {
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
  return { s: q[0], v: q[1], t: q[2], i: m.r?.[q[3]] ? `Qoida: ${m.r[q[3]]}` : "", teg: `${n}-mavzu · ${m.bolimlar[q[3]]} · ${q[4]}-daraja` };
}

// "m12" — o'quvchi o'zi tanlagan bitta mavzu, qolganlari — adaptiv test bo'limlari
const adNomi = (sc) => (sc.startsWith("m") ? `📚 ${adDoira(sc)?.nom || "Mavzu bo‘yicha test"}` : "🎯 Adaptiv test");

function adTest(sess) {
  return { id: "ad", nomi: adNomi(sess.ad.sc), adaptiv: true, savollar: sess.ad.q.map(adSavol) };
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
        ...(bor ? [[{ text: "📊 Mening darajam", callback_data: "ads" }]] : []),
        [{ text: "⬅️ Mavzular", callback_data: "mt" }, ...ORQAGA],
      ],
    },
  });
}

// ---------- mavzu bo'yicha test ----------
// O'quvchi mavzuni va savollar sonini o'zi tanlaydi, savollar adaptiv test bankidan (kitob/testlar-2-qism.json)
// uning darajasiga qarab va qaytarilmaydigan qilib tanlanadi.
const MT_SONI = [10, 20, 30];
const MT = [
  { nom: "Umumiy kimyo, 1-qism", dan: 1, gacha: 16 },
  { nom: "Umumiy kimyo, 2-qism", dan: 17, gacha: 32 },
  { nom: "Anorganik kimyo", dan: 33, gacha: 41 },
  { nom: "Organik kimyo", dan: 42, gacha: 53 },
  { nom: "Masalalar (oleum, plastinka, aralashma)", dan: 54, gacha: 58 },
];
const mtMavzular = (b) => AD().filter((m) => m.n >= b.dan && m.n <= b.gacha);

async function mtBolim(env, chat, msgId) {
  return edit(env, chat, msgId, {
    text:
      "📚 <b>Mavzu bo‘yicha test</b>\n\nIstagan mavzuingizni tanlang, bot shu mavzudan sizga test tuzib beradi: " +
      `<b>${AD().length} ta mavzu, ${AD().reduce((a, m) => a + m.q.length, 0)} ta savol</b>.\n\nBo‘limni tanlang:`,
    reply_markup: { inline_keyboard: [
      [{ text: "🎯 Zaif mavzularimdan (bot tanlaydi)", callback_data: "ad" }],
      ...MT.map((b, i) => [{ text: `${b.nom} · ${mtMavzular(b).length} ta mavzu`, callback_data: `mt:${i}` }]),
      ORQAGA] },
  });
}

async function mtRoyxat(env, chat, msgId, i) {
  const b = MT[i];
  if (!b) return mtBolim(env, chat, msgId);
  return edit(env, chat, msgId, {
    text: `📚 <b>${b.nom}</b>\nMavzuni tanlang:`,
    reply_markup: { inline_keyboard: [
      ...mtMavzular(b).map((m) => [{ text: `${m.n}. ${m.nom}`.slice(0, 60), callback_data: `mv:${m.n}` }]),
      [{ text: "⬅️ Bo‘limlar", callback_data: "mt" }, ...ORQAGA]] },
  });
}

async function mtMavzu(env, chat, msgId, uid, n) {
  const m = adMavzu(n);
  if (!m) return mtBolim(env, chat, msgId);
  const b = adBaho(await adProfil(env, uid), (await kvGet(env, "adg")) || {}, m);
  const sonlar_ = MT_SONI.filter((x) => x <= m.q.length);
  return edit(env, chat, msgId, {
    text:
      `📚 <b>${m.n}. ${esc(m.nom)}</b>\n\nBu mavzuda ${m.q.length} ta savol bor:\n` +
      m.bolimlar.slice(0, 25).map((x) => `▫️ ${esc(x)}`).join("\n") +
      (b.bor ? `\n\n${adBelgi(b.m)} Sizning darajangiz: <b>${foizi(b.m)}</b> (${b.rc}/${b.rn} to‘g‘ri)` : "") +
      "\n\nNechta savoldan test tuzay?",
    reply_markup: { inline_keyboard: [
      (sonlar_.length ? sonlar_ : [AD_SONI]).map((x) => ({ text: `${Math.min(x, m.q.length)} ta`, callback_data: `a:m${m.n}:${x}` })),
      [{ text: "⬅️ Mavzular", callback_data: `mt:${MT.findIndex((x) => m.n >= x.dan && m.n <= x.gacha)}` }, ...ORQAGA]] },
  });
}

async function adBoshla(env, chat, msgId, uid, sc, soni = AD_SONI) {
  const doira = adDoira(sc);
  if (!doira || !doira.mavzular.length) return edit(env, chat, msgId, { text: "Bu bo‘lim topilmadi.", reply_markup: { inline_keyboard: [[{ text: "🎯 Adaptiv test", callback_data: "ad" }]] } });
  const p = await adProfil(env, uid);
  const g = (await kvGet(env, "adg")) || {};
  const q = adReja(p, g, doira.mavzular, Math.min(MT_SONI.includes(soni) ? soni : AD_SONI, doira.mavzular.reduce((a, m) => a + m.q.length, 0)));
  if (!q.length) return edit(env, chat, msgId, { text: "Savollar topilmadi.", reply_markup: { inline_keyboard: [ORQAGA] } });
  const sess = { v: SESS_V, test: "ad", i: 0, jv: [], ad: { sc, q, soni } };
  return savolKorsat(env, chat, msgId, uid, sess, 0);
}

async function adYakunla(env, chat, msgId, uid, sess) {
  const { togri, xato, bosh } = natija(adTest(sess), sess);
  const topdi = (k) => togri_mi(adSavol(sess.ad.q[k]), sess.jv[k]);
  const p = await adProfil(env, uid);
  const g = (await kvGet(env, "adg")) || {};
  // shu testda uchragan kichik mavzular: eski natijalar 0,85 ga kamayadi, keyin yangilari qo'shiladi
  const yangi = {};
  sess.ad.q.forEach(([n, i], k) => {
    if (sess.jv[k] == null) return; // javobsiz savol o'zlashtirish hisobiga kirmaydi
    const q = adMavzu(n).q[i];
    const ok = topdi(k);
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
  p.k = [...p.k, ...sess.ad.q.filter((_, k) => sess.jv[k] != null).map(([n, i]) => `${n}.${i}`)].slice(-AD_KORILGAN);
  p.testlar = (p.testlar || 0) + 1;
  await kvPut(env, `ad:${uid}`, p);
  await kvPut(env, "adg", g);
  await env.KV.delete(`s:${uid}`);
  await hisob(env, uid, (x) => x.t++);

  const jami = sess.ad.q.length;
  const foiz = Math.round((togri / jami) * 100);
  // shu testdagi mavzular bo'yicha
  const boy = new Map();
  sess.ad.q.forEach(([n], k) => { const x = boy.get(n) || [0, 0]; x[0] += topdi(k) ? 1 : 0; x[1]++; boy.set(n, x); });
  const qatorlar = [...boy.entries()].sort((a, b) => a[0] - b[0]).map(([n, [c, t]]) => `${c === t ? "✅" : c ? "➖" : "❌"} ${n}. ${esc(adMavzu(n).nom.slice(0, 45))} — ${c}/${t}`);
  // eng zaif kichik mavzular (natijasi borlari)
  const zaif = [];
  AD().forEach((m) => adBaho(p, g, m).subs.forEach((s) => { if (s.bor && s.rc < s.rn) zaif.push({ m, s }); }));
  zaif.sort((a, b) => a.s.m - b.s.m);
  const baho = foiz >= 90 ? "🏆 A’lo!" : foiz >= 70 ? "🔥 Juda yaxshi!" : foiz >= 50 ? "👍 Yaxshi" : "📖 Yana mashq qiling";
  const mavzuli = sess.ad.sc.startsWith("m");
  return edit(env, chat, msgId, {
    text:
      `🏁 <b>${esc(adNomi(sess.ad.sc))}</b>` + (mavzuli ? "" : ` · ${esc(adDoira(sess.ad.sc)?.nom || "")}`) + "\n\n" +
      `Natija: <b>${togri}/${jami}</b> (${foiz}%) — ${baho}\n` + xatoMatni(xato, bosh) +
      `\n<b>Mavzular bo‘yicha:</b>\n${qatorlar.join("\n")}\n` +
      (zaif.length
        ? `\n<b>Takrorlash kerak:</b>\n` + zaif.slice(0, 3).map(({ m, s }) => `${adBelgi(s.m)} ${m.n}-mavzu: ${esc(m.bolimlar[s.b])} (${s.rc}/${s.rn})`).join("\n") + "\n"
        : "") +
      (mavzuli ? "\n➡️ Yangi testda boshqa savollar tushadi." : "\n➡️ Keyingi test shu natijaga qarab tuziladi: zaif mavzulardan ko‘proq savol tushadi."),
    reply_markup: {
      inline_keyboard: [
        ...(mavzuli ? [sinash(sess.ad.sc, `Men «${adDoira(sess.ad.sc)?.nom}» testida ${togri}/${jami} oldim. Sen nechta topasan?`)] : []),
        [{ text: mavzuli ? "🔁 Shu mavzudan yangi test" : "🎯 Keyingi adaptiv test", callback_data: `a:${sess.ad.sc}:${sess.ad.soni || AD_SONI}` }],
        [{ text: "📊 Mening darajam", callback_data: "ads" }, mavzuli ? { text: "📚 Boshqa mavzu", callback_data: "mt" } : { text: "🔀 Boshqa bo‘lim", callback_data: "ad" }],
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
      "📊 <b>Mening darajam</b> (adaptiv va mavzu testlari bo‘yicha)\n\n" +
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
    // xuddi shu hujjat ekranda turgan bo'lsa (33–35-savollar), faqat izohi va tugmalari yangilanadi
    if (msgId && m.ekranda === m.document) {
      const r = await tg(env, "editMessageCaption", { chat_id: chat, message_id: msgId, caption: m.text, parse_mode: "HTML", reply_markup: m.reply_markup });
      if (r?.ok || /not modified/.test(r?.description || "")) return r;
    }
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
  return edit(env, chat, msgId, menyu(u?.ism || "Do‘st", !!(await faolTest(env, uid)), YE().length > 0 && adminmi(env, uid), oyinBormi(env, uid)));
}

// Yechilmagan bo'lsa — darhol birinchi savol (yoki to'xtagan joyi), yechilgan bo'lsa — natija va reyting
async function kunlikOch(env, chat, msgId, uid) {
  const id = kunlikTest().id;
  const f = await faolTest(env, uid);
  if (f?.test === id) return savolKorsat(env, chat, msgId, uid, f, f.i);
  if (f?.b || f?.test?.startsWith("gr-") || (await kvGet(env, `u:${uid}`))?.natijalar?.[id]) return kunlikBolim(env, chat, msgId, uid);
  return testBoshla(env, chat, msgId, uid, id);
}

async function kunlikBolim(env, chat, msgId, uid) {
  const t = kunlikTest();
  const u = await kvGet(env, `u:${uid}`);
  const n = u?.natijalar?.[t.id];
  return edit(env, chat, msgId, {
    text:
      `<b>${t.nomi}</b>\n${t.savollar.length} ta savol. Har kuni yangi, hamma uchun bir xil.` +
      (n ? `\n\nBugungi natijangiz: <b>${n.ball}/${n.jami}</b>` : ""),
    reply_markup: { inline_keyboard: [[{ text: n ? "🔁 Qayta yechish" : "▶️ Boshlash", callback_data: `t:${t.id}` }], ORQAGA] },
  });
}

async function haftalikBolim(env, chat, msgId, uid) {
  const ts = ochiqTestlar().slice().reverse();
  const u = await kvGet(env, `u:${uid}`);
  if (!ts.length) return edit(env, chat, msgId, { text: "Haftalik testlar yakshanba kuni ochiladi. Kuting! ⏳", reply_markup: { inline_keyboard: [ORQAGA] } });
  return edit(env, chat, msgId, {
    text: "🗓 <b>Haftalik testlar</b>\nMilliy sertifikat formatida, kimyo testlari 43 savol va 180 daqiqa. " + SERT_FOIZ + "%+ natijaga sertifikat beriladi.\n\n" +
      ts.map((t) => {
        const n = u?.natijalar?.[t.id];
        return `• <b>${esc(t.nomi)}</b> — ${esc(t.mavzu)} (${t.savollar.length} savol)` + (n ? ` · ✅ ${n.ball}/${n.jami}` : "");
      }).join("\n"),
    reply_markup: { inline_keyboard: [...ts.map((t) => [{ text: t.nomi, callback_data: `${t.imtihon ? "msb" : "t"}:${t.id}` }]), ORQAGA] },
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
  const bor = Object.keys((await adProfil(env, uid)).s).length > 0;
  return edit(env, chat, msgId, {
    text: "👤 <b>Natijalarim</b>\n\n" + (n.length ? n.slice(0, 20).map(([id, x]) => `• ${esc(x.nomi)}: <b>${x.ball}/${x.jami}</b> (${x.foiz}%)`).join("\n") : "Hali kunlik yoki haftalik test yechmadingiz."),
    reply_markup: { inline_keyboard: [
      ...(bor ? [[{ text: "📊 Mavzular bo‘yicha darajam", callback_data: "ads" }]] : []),
      [{ text: "🎓 Sertifikatlarim", callback_data: "srt" }],
      ORQAGA] },
  });
}

async function sertifikatBolim(env, chat, msgId, uid) {
  const u = await kvGet(env, `u:${uid}`);
  const mos = Object.entries(u?.natijalar || {}).filter(([id, x]) => !/^(kun|gr)-/.test(id) && x.foiz >= SERT_FOIZ);
  return edit(env, chat, msgId, {
    text: "🎓 <b>Sertifikat</b>\n\nHaftalik testdan kamida <b>" + SERT_FOIZ + "%</b> natija olsangiz, ismingiz yozilgan PDF sertifikat beriladi.\n\n" +
      (mos.length ? "Sizda mavjud:" : "Hozircha sertifikat yo‘q. 🗓 Haftalik testni yeching!"),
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

// ---------- video yechimlar (bot/yechimlar.json): variant bosilsa, hamma savolning videosi tartib bilan keladi ----------
// Faqat admin (ADMIN_ID) ko'radi va ocha oladi: menyuda ham, tugma bosilganda ham tekshiriladi.
// Tugmalar: ye — variantlar, yv:<v> — variantning hamma videosi, yk:<v>:<n> — bitta video (eski xabarlardagi tugmalar).
// Video birinchi marta fayldan yuklanadi (env.FAYL, poll.mjs beradi), keyin Telegram file_id si bilan darhol ketadi.
// Fayl o'zgarsa build.py dagi "h" (fayl izi) ham o'zgaradi va video qaytadan yuklanadi.
const YE = () => DATA.yechimlar?.variantlar || [];
const YE_ORALIQ = 1100; // ms: Telegram bitta chatga sekundiga ~1 ta xabar ruxsat beradi
async function yeBolim(env, chat, msgId) {
  return edit(env, chat, msgId, {
    text: `🎬 <b>${esc(DATA.yechimlar?.nomi)}</b>\n\nVariantni tanlang, hamma savolning video yechimi tartib bilan yuboriladi:`,
    reply_markup: { inline_keyboard: [...YE().map((v, i) => [{ text: `📘 ${v.nomi} (${v.savollar.length} ta video)`, callback_data: `yv:${i}` }]), ORQAGA] },
  });
}
async function yeVideo(env, chat, vi, i, jim) {
  const v = YE()[vi], q = v?.savollar[i];
  if (!q) return { ok: false, description: "video topilmadi" };
  const asos = {
    chat_id: chat, parse_mode: "HTML", supports_streaming: true, width: 1080, height: 1920, duration: q.sek, disable_notification: !!jim,
    caption: `🎬 <b>${esc(v.nomi)} · ${q.n}-savol</b>\n${esc(q.nomi)}\n\n✅ Javob: <tg-spoiler>${esc(q.javob)}</tg-spoiler>\n\n👉 @kimyo_noldann`,
  };
  const kalit = `vf:${q.fayl}:${q.h}`;
  const id = await env.KV.get(kalit);
  if (id) {
    const r = await tg(env, "sendVideo", { ...asos, video: id });
    if (r.ok || !/file/i.test(r.description || "")) return r;
  }
  const baytlar = env.FAYL?.(q.fayl);
  if (!baytlar) return { ok: false, description: `fayl yo'q: ${q.fayl}` };
  await tg(env, "sendChatAction", { chat_id: chat, action: "upload_video" });
  const base = env.TG_API || "https://api.telegram.org";
  for (let n = 0; ; n++) {
    const fd = new FormData();
    for (const [k, x] of Object.entries(asos)) fd.append(k, String(x));
    fd.append("video", new Blob([baytlar], { type: "video/mp4" }), `${q.n}-savol.mp4`);
    const r = await fetch(`${base}/bot${env.BOT_TOKEN}/sendVideo`, { method: "POST", body: fd }).then((x) => x.json())
      .catch((e) => ({ ok: false, description: String(e?.message || e) }));
    if (r.error_code === 429 && n < 3) { await new Promise((k) => setTimeout(k, (r.parameters?.retry_after ?? 5) * 1000)); continue; }
    if (r.ok && r.result.video) await env.KV.put(kalit, r.result.video.file_id);
    return r;
  }
}
async function yeHammasi(env, chat, uid, vi) {
  const v = YE()[vi];
  if (!v) return yeBolim(env, chat, null);
  // qayta-qayta bosilsa, videolar ikki marta ketmasin
  const band = `yb:${uid}:${vi}`;
  if (await env.KV.get(band)) return edit(env, chat, null, { text: "⏳ Bu variant hozirgina yuborildi. Bir ozdan keyin qayta urinib ko‘ring." });
  await env.KV.put(band, "1", { expirationTtl: 120 + v.savollar.length * 10 });
  await edit(env, chat, null, { text: `📘 <b>${esc(v.nomi)}</b>\n${v.savollar.length} ta savolning video yechimi yuborilmoqda…` });
  const xato = [];
  for (let i = 0; i < v.savollar.length; i++) {
    const r = await yeVideo(env, chat, vi, i, true);
    if (r.error_code === 403) return; // botni bloklagan
    if (!r.ok) { xato.push(v.savollar[i].n); console.log(`video ${v.savollar[i].fayl}: ${r.description}`); }
    await new Promise((k) => setTimeout(k, env.YE_ORALIQ ?? YE_ORALIQ));
  }
  return edit(env, chat, null, {
    text: xato.length ? `⚠️ Yuborilmagan savollar: ${xato.join(", ")}. Birozdan keyin qayta urinib ko‘ring.` : `✅ <b>${esc(v.nomi)}</b>: hamma yechim yuborildi.`,
    reply_markup: { inline_keyboard: [[{ text: "📘 Variantlar", callback_data: "ye" }], ORQAGA] },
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
    text: "✅ Natijalar yuborildi.\n\nSiz ham shunday natijaga erishing: 📝 kunlik va 🗓 haftalik testlarni yeching!\n👉 @kimyo_noldann",
    reply_markup: { inline_keyboard: [[{ text: `⬅️ ${y.yil}-yil`, callback_data: `sy:${yi}` }, { text: "📅 Yillar", callback_data: "sn" }], ORQAGA] },
  });
}

async function sertifikatBer(env, chat, uid, testId) {
  const u = await kvGet(env, `u:${uid}`);
  const n = u?.natijalar?.[testId];
  if (!n || n.foiz < SERT_FOIZ || /^(kun|gr)-/.test(testId)) return edit(env, chat, null, { text: "Bu test uchun sertifikat olish sharti bajarilmagan." });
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
    if (w.test.startsWith("gr-")) return testBoshla(env, chat, null, from.id, w.test);
    return sertifikatBer(env, chat, from.id, w.test);
  }

  if (text === "/stat" && adminmi(env, from.id)) return edit(env, chat, null, { text: await statMatni(env) });

  if (text === "/natija" && adminmi(env, from.id)) return grNatija(env, chat, GURUH().at(-1));

  await hisob(env, from.id);
  // havola yoki buyruq bilan kelgan bo'lsa, menyusiz o'sha joy ochiladi
  const h = text.match(/^\/start (\S+)$/)?.[1].match(HAVOLA);
  if (h) await hisob(env, from.id, (x) => { const m = h[1] || "gr"; x.m[m] = (x.m[m] || 0) + 1; });
  const joy = h ? h[2] || h[3] : { "/test": "kun", "/mavzu": "mavzu", "/imtihon": "imtihon", "/reyting": "reyting", "/natija": "natija" }[text];
  if (await tosiq(env, chat, null, from.id, joy ? `joy:${joy}` : "")) return;
  if (joy === "mavzu") return mtBolim(env, chat, null);
  if (joy === "reyting") return reytingBolim(env, chat, null, from.id);
  if (joy === "natija") return natijaBolim(env, chat, null, from.id);
  if (joy) return joyOch(env, chat, null, from, joy);
  if (!text.startsWith("/") && (await imMatn(env, chat, from, text))) return;
  return menyuniKorsat(env, chat, null, from.id);
}

async function onCallback(env, cb) {
  const from = cb.from;
  const chat = cb.message.chat.id;
  const mid = cb.message.message_id;
  let d = cb.data || "";

  if (d.startsWith("he:")) return haftalikElonTasdiq(env, cb);
  if (d === "ig") {
    await env.KV.put(`ig:${from.id}`, "1");
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "Endi «Instagram sahifasini ochish» ni bosing" });
    return edit(env, chat, mid, obunaXabari(await obunami(env, from.id, true), true));
  }
  if (d === "chk") {
    const yoq = await obunami(env, from.id, true);
    if (yoq.length) {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, show_alert: true,
        text: yoq.includes(KANALLAR[0]) ? `❗️ ${KANALLAR[0]} kanaliga hali obuna bo‘lmadingiz` : "❗️ Instagram tugmasini bosib, sahifaga obuna bo‘ling" });
      return edit(env, chat, mid, obunaXabari(yoq));
    }
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "✅ Rahmat! Davom etamiz" });
    await foydalanuvchi(env, from);
    // to'xtagan joyidan davom etadi (gk — 2026-12-28 gacha guruh testi havolasi shu kalitda turgan)
    const eski = await env.KV.get(`gk:${from.id}`);
    const davomi = (await env.KV.get(`kd:${from.id}`)) || (eski ? `joy:${eski}` : "");
    await env.KV.delete(`gk:${from.id}`);
    await env.KV.delete(`kd:${from.id}`);
    if (davomi.startsWith("joy:")) {
      const joy = davomi.slice(4);
      if (joy === "mavzu") return mtBolim(env, chat, mid);
      if (joy === "reyting") return reytingBolim(env, chat, mid, from.id);
      if (joy === "natija") return natijaBolim(env, chat, mid, from.id);
      return joyOch(env, chat, mid, from, joy);
    }
    // vaqtli imtihon o'z-o'zidan boshlanib ketmasin: "Boshlash" tugmali sahifasi ochiladi
    if (davomi.startsWith("t:") && darhol(davomi)) return imKirish(env, chat, mid, from.id, davomi.slice(2));
    if (davomi) return onCallback(env, { ...cb, data: davomi });
    return (await faolTest(env, from.id)) ? davomEt(env, chat, mid, from) : menyuniKorsat(env, chat, mid, from.id);
  }

  await hisob(env, from.id);
  if (d !== "es:0" && (await tosiq(env, chat, mid, from.id, d, darhol(d)))) return tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
  // eski xabardagi "Boshlash" / "Qayta yechish": kechagi kunlik test emas, bugungisi ochiladi
  if (/^t:kun-/.test(d) && d !== `t:${kunlikTest().id}`) d = "kun";

  if (d.startsWith("j:")) {
    const [, i, k] = d.split(":");
    return javob(env, chat, mid, from.id, Number(i), Number(k), cb.id);
  }
  if (d.startsWith("ej:")) return imJavob(env, chat, mid, from, d, cb.id);
  await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
  if (d === "men") return menyuniKorsat(env, chat, mid, from.id);
  if (d === "dav") return davomEt(env, chat, mid, from);
  // tugallanmagan imtihon bo'lsa, yangi test uni o'chirib yubormasin: avval so'raladi ("z:" — baribir boshlash)
  if (/^(t|a|e2):/.test(d)) {
    const f = await faolTest(env, from.id);
    if (f?.b && !imTugadi(f, testTop(f.test))) return edit(env, chat, mid, {
      text: `⏳ <b>${esc(testTop(f.test).nomi)}</b> hali tugallanmagan, vaqti ketyapti.\nYangi test boshlansa, undagi javoblaringiz o‘chadi.`,
      reply_markup: { inline_keyboard: [DAVOM, [{ text: "🆕 Baribir yangi test", callback_data: `z:${d}` }], ORQAGA] },
    });
  }
  // guruh testi uzun: boshqa test ochilsa, yarim qolgan javoblar jim o'chib ketmasin
  if (/^(t|a|e2):/.test(d)) {
    const f = await faolTest(env, from.id);
    if (f?.test?.startsWith("gr-") && d !== `t:${f.test}`) return edit(env, chat, mid, {
      text: `📝 <b>${esc(testTop(f.test).nomi)}</b> hali yakunlanmagan.\nYangi test boshlansa, undagi javoblaringiz o‘chadi.`,
      reply_markup: { inline_keyboard: [DAVOM, [{ text: "🆕 Baribir yangi test", callback_data: `z:${d}` }], ORQAGA] },
    });
  }
  if (d.startsWith("z:")) d = d.slice(2);
  if (d.startsWith("gy:")) return grYechim(env, chat, mid, from.id, ...d.slice(3).split(":"));
  if (d.startsWith("gn:")) return adminmi(env, from.id) ? grNatija(env, chat, testTop(d.slice(3))) : menyuniKorsat(env, chat, mid, from.id);
  if (/^e[2ghforybkn]:/.test(d)) return imTugma(env, chat, mid, from, d);
  if (d === "mt") return mtBolim(env, chat, mid);
  if (d.startsWith("mt:")) return mtRoyxat(env, chat, mid, Number(d.slice(3)));
  if (d.startsWith("mv:")) return mtMavzu(env, chat, mid, from.id, Number(d.slice(3)));
  if (d === "kun") return kunlikOch(env, chat, mid, from.id);
  if (d === "oyin") return oyinBolim(env, chat, mid, from.id);
  if (d === "yana") return yanaBolim(env, chat, mid, from.id);
  if (d.startsWith("es:")) return eslatmaSozla(env, chat, mid, from.id, d === "es:1");
  if (d.startsWith("to:")) return tongSozla(env, chat, mid, from.id, d === "to:1");
  if (d === "ad") return adaptivBolim(env, chat, mid, from.id);
  if (d === "ms") return milliyBolim(env, chat, mid);
  if (d.startsWith("msy:")) return milliyYil(env, chat, mid, Number(d.slice(4)));
  if (d.startsWith("msb:")) return imKirish(env, chat, mid, from.id, d.slice(4));
  if (d === "ads") return adDaraja(env, chat, mid, from.id);
  if (d.startsWith("am:")) return mtBolim(env, chat, mid);
  if (d.startsWith("a:")) {
    const [, sc, soni] = d.split(":");
    return adBoshla(env, chat, mid, from.id, sc, Number(soni) || AD_SONI);
  }
  if (d === "hft") return haftalikBolim(env, chat, mid, from.id);
  if (d === "rey") return reytingBolim(env, chat, mid, from.id);
  if (d === "nat") return natijaBolim(env, chat, mid, from.id);
  if (d === "srt") return sertifikatBolim(env, chat, mid, from.id);
  if (d === "mat") return materialBolim(env, chat, mid);
  // video yechimlar faqat adminga: boshqalarda eski xabardagi tugma bosilsa ham menyu ochiladi
  if (/^(ye$|yv:|yk:)/.test(d) && !adminmi(env, from.id)) return menyuniKorsat(env, chat, null, from.id);
  if (d === "ye") return yeBolim(env, chat, cb.message.video ? null : mid);
  if (d.startsWith("yv:")) {
    // uzoq davom etadi: bot boshqa o'quvchilarni kutdirmasin (env.FON — poll.mjs fonda yuritadi)
    const ish = yeHammasi(env, chat, from.id, Number(d.slice(3)));
    return env.FON ? env.FON(ish) : ish;
  }
  if (d.startsWith("yk:")) {
    const [, vi, i] = d.split(":").map(Number);
    return yeVideo(env, chat, vi, i);
  }
  if (d === "sn") return natijaYillar(env, chat, mid);
  if (d.startsWith("sy:")) return natijaYil(env, chat, mid, Number(d.slice(3)));
  if (d.startsWith("sb:")) {
    const [, yi, bi] = d.split(":");
    return natijaYubor(env, chat, from.id, Number(yi), bi);
  }
  if (d.startsWith("g:")) return otish(env, chat, mid, from.id, Number(d.slice(2)));
  if (d === "fin" || d === "fin!") return yakunla(env, chat, mid, from, d === "fin!");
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
  // bot yangilangach eski xabarlardagi tugmalar (nxt, my:, oy...) menyuga olib boradi
  return menyuniKorsat(env, chat, null, from.id);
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
    `\n\nTabriklaymiz! 🎉 Keyingi haftada siz ham ro‘yxatda bo‘ling, bugungi testni yeching:\n👉 <a href="${havola("k-kun")}">@${bot}</a>` +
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
  // Imtihon vaqti: poll.mjs har siklda tugallanmagan testlar uchun chaqiradi (ogohlantirish va avtomatik yakunlash)
  async vaqt(env, uid) {
    return imVaqt(env, uid);
  },
  // Kunlik test eslatmasi: poll.mjs har siklda chaqiradi, soat va takror tekshiruvi ichida
  async eslatma(env) {
    return eslatmaYubor(env);
  },
  // Kunlik test hammaga ertalab: poll.mjs fonda chaqiradi
  async tong(env) {
    return tongYubor(env);
  },
  async scheduled(ev, env, ctx) {
    ctx.waitUntil(haftalikElon(env));
  },
};
