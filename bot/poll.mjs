// Botni GitHub Actions'da ishlatish (Cloudflare'siz): getUpdates (long polling) bilan.
// Worker kodi (src/index.js) o'zgarmaydi: har bir yangilanish worker.fetch() ga webhook kabi beriladi.
// KV — kv.json fayli (workflow uni actions/cache orqali keyingi ishga o'tkazadi).
// Tasdiqlash tugmalari (ok:/no:, scripts/korik.py) ham shu yerda qayta ishlanadi, chunki
// getUpdates'ni bir vaqtda faqat bitta dastur o'qiy oladi.
//
// Chiqish kodlari: 0 — vaqt tugadi yoki repo yangilandi (keyingi ish boshlanadi),
//                  3 — webhook o'rnatilgan (Cloudflare ishlayapti), keyingi ish kerak emas.
import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import dns from "node:dns";
import { execFileSync } from "node:child_process";
import worker from "./dist/worker.mjs";

const TOKEN = (process.env.TELEGRAM_TOKEN || "").replace(/\s+/g, "");
const CHAT_ID = (process.env.TELEGRAM_CHAT_ID || "").replace(/\s+/g, "");
const ADMIN_ENV = (process.env.ADMIN_ID || "").replace(/\s+/g, "");
const KV_FILE = process.env.KV_FILE || "kv.json";
const DAQIQA = Number(process.env.ISHLASH_DAQIQA || 340);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
if (!TOKEN) throw new Error("TELEGRAM_TOKEN yo'q");

// Node har bir manzilga ulanishga atigi 250 ms beradi, Telegram sekinroq javob bersa "ETIMEDOUT" bo'lib qoladi.
// GitHub serverlarida IPv6 yo'q, shuning uchun avval IPv4.
net.setDefaultAutoSelectFamilyAttemptTimeout(4000);
dns.setDefaultResultOrder("ipv4first");
// Bitta kutilmagan xato (2026-12-27 da test paytida 14 marta) botni to'xtatmasin
process.on("unhandledRejection", (e) => console.log("ushlanmagan xato:", String(e?.stack || e).slice(0, 300)));

const tugash = Date.now() + DAQIQA * 60000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, body = {}) {
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return await r.json();
    } catch (e) {
      console.log(`${method}: tarmoq xatosi, qayta urinish`);
      await sleep(3000 * (i + 1));
    }
  }
  return { ok: false, description: "tarmoq" };
}

// ---------- KV (fayl) ----------
let kv = {};
try { kv = JSON.parse(fs.readFileSync(KV_FILE, "utf8")); } catch { kv = {}; }
let ozgardi = true;
const KV = {
  async get(k) {
    const x = kv[k];
    if (!x) return null;
    if (x.exp && x.exp < Date.now()) { delete kv[k]; return null; }
    return x.v;
  },
  async put(k, v, o) {
    kv[k] = { v: String(v), exp: o?.expirationTtl ? Date.now() + o.expirationTtl * 1000 : 0 };
    ozgardi = true;
  },
  async delete(k) { delete kv[k]; ozgardi = true; },
};
function saqla() {
  if (!ozgardi) return;
  const t = Date.now();
  for (const k of Object.keys(kv)) if (kv[k].exp && kv[k].exp < t) delete kv[k];
  fs.writeFileSync(KV_FILE + ".tmp", JSON.stringify(kv));
  fs.renameSync(KV_FILE + ".tmp", KV_FILE);
  ozgardi = false;
}

const SECRET = "lokal";
// Video yechimlar fayli (index.js, yeVideo): faqat kitob/yechimlar/ ichidan
const FAYL = (yol) => { try { return /^kitob\/yechimlar\/[\w/-]+\.mp4$/.test(yol) ? fs.readFileSync(path.join(ROOT, yol)) : null; } catch { return null; } };
// Uzoq ishlar (hamma videoni yuborish) fonda ketadi; dastur tugashidan oldin kutib olinadi
const fondagi = new Set();
const FON = (p) => { const x = Promise.resolve(p).catch((e) => console.log("fon:", String(e?.stack || e).slice(0, 300))).finally(() => fondagi.delete(x)); fondagi.add(x); };
const USERS = () => Object.keys(kv).filter((k) => /^u:\d+$/.test(k)).map((k) => k.slice(2));
const env = { BOT_TOKEN: TOKEN, WEBHOOK_SECRET: SECRET, KV, FAYL, FON, USERS, ...(ADMIN_ENV ? { ADMIN_ID: ADMIN_ENV } : {}) };

// ---------- tasdiqlash (korik.py tugmalari) ----------
let adminCache = null;
async function adminId() {
  if (ADMIN_ENV) return Number(ADMIN_ENV);
  if (adminCache) return adminCache;
  const r = await api("getChatAdministrators", { chat_id: CHAT_ID });
  adminCache = r.ok ? r.result.find((m) => m.status === "creator")?.user.id : null;
  return adminCache;
}

function git(...a) {
  return execFileSync("git", a, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

// Admin botga yuborgan rasm/fayllar (sertifikatlar): kanal/botga-yuklangan.json ga yoziladi,
// keyin scripts/natijalar_kanal.py ularni natijalar kanaliga joylaydi.
function gitSaqla(ozgartir, xabar) {
  for (let urinish = 0; urinish < 4; urinish++) {
    try {
      git("pull", "-q", "--rebase", "origin", "main");
      if (!ozgartir()) return;
      git("add", "-A", "kanal", "navbat");
      git("commit", "-q", "-m", xabar);
      git("push", "-q", "origin", "HEAD:main");
      return;
    } catch (e) {
      console.log("git saqlashda xato, qayta urinish:", String(e.stderr || e.message).slice(0, 300));
      try { git("reset", "-q", "--hard", "origin/main"); } catch {}
      execFileSync("sleep", ["5"]);
    }
  }
}

const javobBerilganGuruh = new Set();
// Fayl yoki rasmni kanal/yuklangan/ ga yuklab oladi (Claude o'qib, postga aylantirishi uchun).
async function faylniOl(m, id) {
  const doc = m.document || m.video || (m.photo ? m.photo[m.photo.length - 1] : null);
  if (!doc) return null;
  const nom = (m.document?.file_name || (m.video ? m.video.file_name || `video-${id}.mp4` : `rasm-${id}.jpg`)).replace(/[^\p{L}\p{N}._-]+/gu, "_").slice(-80);
  const f = await api("getFile", { file_id: doc.file_id });
  if (!f.ok) { console.log(`getFile ${id}: ${f.description}`); return { file_id: doc.file_id, fayl_nomi: nom }; }
  const r = await fetch(`https://api.telegram.org/file/bot${TOKEN}/${f.result.file_path}`);
  const dir = path.join(ROOT, "kanal", "yuklangan");
  fs.mkdirSync(dir, { recursive: true });
  const yol = path.join(dir, `${id}-${nom}`);
  fs.writeFileSync(yol, Buffer.from(await r.arrayBuffer()));
  return { file_id: doc.file_id, fayl_nomi: nom, fayl: path.relative(ROOT, yol) };
}

// Oldin saqlangan, lekin fayli yuklab olinmagan yozuvlar: xabarni admin chatiga jim forward qilib
// file_id ni olamiz, nusxani darhol o'chiramiz, faylni yuklab olamiz.
async function eskiFayllar() {
  const fp = path.join(ROOT, "kanal", "botga-yuklangan.json");
  if (!fs.existsSync(fp)) return;
  const r = JSON.parse(fs.readFileSync(fp, "utf8"));
  const olindi = {};
  for (const x of r.filter((x) => x.tur === "fayl" && !x.fayl)) {
    const f = await api("forwardMessage", { chat_id: x.chat, from_chat_id: x.chat, message_id: x.id, disable_notification: true });
    if (!f.ok) { console.log(`forward ${x.id}: ${f.description}`); continue; }
    await api("deleteMessage", { chat_id: x.chat, message_id: f.result.message_id });
    const q = await faylniOl(f.result, x.id);
    if (q) olindi[x.id] = q;
  }
  if (!Object.keys(olindi).length) return;
  gitSaqla(() => {
    const r2 = JSON.parse(fs.readFileSync(fp, "utf8"));
    for (const x of r2) if (olindi[x.id] && !x.fayl) Object.assign(x, olindi[x.id]);
    fs.writeFileSync(fp, JSON.stringify(r2, null, 2));
    return true;
  }, `Botga yuklangan fayllar yuklab olindi: ${Object.keys(olindi).length} ta`);
  console.log(`ESKI FAYLLAR olindi: ${Object.keys(olindi).length}`);
}

async function yuklash(msg) {
  const fp = path.join(ROOT, "kanal", "botga-yuklangan.json");
  const yozuv = {
    chat: msg.chat.id, id: msg.message_id, tur: msg.photo ? "rasm" : msg.video ? "video" : "fayl",
    guruh: msg.media_group_id || null, izoh: msg.caption || "",
    sana: new Date(msg.date * 1000).toISOString(),
  };
  if (yozuv.tur !== "rasm") {
    try { Object.assign(yozuv, (await faylniOl(msg, msg.message_id)) || {}); }
    catch (e) { console.log("fayl yuklab olinmadi:", String(e).slice(0, 200)); }
  }
  gitSaqla(() => {
    const r = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, "utf8")) : [];
    if (r.some((x) => x.chat === yozuv.chat && x.id === yozuv.id)) return false;
    r.push(yozuv);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, JSON.stringify(r, null, 2));
    return true;
  }, `Botga yuklandi: ${yozuv.tur} ${yozuv.id}`);
  console.log(`YUKLANDI ${yozuv.tur} ${yozuv.id}`);
  if (yozuv.guruh && javobBerilganGuruh.has(yozuv.guruh)) return;
  if (yozuv.guruh) javobBerilganGuruh.add(yozuv.guruh);
  if (yozuv.tur === "video") return api("sendMessage", { chat_id: msg.chat.id, reply_to_message_id: msg.message_id, disable_notification: true,
    text: yozuv.fayl ? "✅ Video saqlandi. Hammasini yuborib bo‘lgach, montaj uchun Claude'ga ayting."
      : "⚠️ Video olinmadi: bot 20 MB dan katta faylni yuklay olmaydi. Uni Claude chatiga tashlang." });
  await api("sendMessage", { chat_id: msg.chat.id, reply_to_message_id: msg.message_id,
    text: "✅ Saqlandi. Natijalar kanaliga joylash uchun Claude'ga ayting." });
}

function tasdiqYoz(qarorlar) {
  for (let urinish = 0; urinish < 4; urinish++) {
    try {
      git("pull", "-q", "--rebase", "origin", "main");
      const navbat = path.join(ROOT, "navbat");
      let bor = false;
      for (const f of fs.readdirSync(navbat).filter((x) => x.endsWith(".json"))) {
        const fp = path.join(navbat, f);
        const p = JSON.parse(fs.readFileSync(fp, "utf8"));
        if (qarorlar[p.tasdiq_id] && p.tasdiq === "kutilmoqda") {
          p.tasdiq = qarorlar[p.tasdiq_id];
          fs.writeFileSync(fp, JSON.stringify(p, null, 2));
          console.log(`TASDIQ ${f}: ${p.tasdiq}`);
          bor = true;
        }
      }
      if (!bor) return false;
      git("add", "navbat");
      git("commit", "-q", "-m", `Tasdiq: ${Object.entries(qarorlar).map(([g, q]) => `${g}=${q}`).join(", ")}`);
      git("push", "-q", "origin", "HEAD:main");
      return true;
    } catch (e) {
      console.log("tasdiqni saqlashda xato, qayta urinish:", String(e.stderr || e.message).slice(0, 300));
      try { git("reset", "-q", "--hard", "origin/main"); } catch {}
      execFileSync("sleep", ["5"]);
    }
  }
}

async function tasdiq(cb) {
  const [tur, ...g] = cb.data.split(":");
  const gid = g.join(":");
  const admin = await adminId();
  if (cb.from.id !== admin) {
    await api("answerCallbackQuery", { callback_query_id: cb.id, text: "Faqat admin tasdiqlay oladi" });
    return;
  }
  await api("answerCallbackQuery", { callback_query_id: cb.id });
  await api("editMessageReplyMarkup", { chat_id: cb.message.chat.id, message_id: cb.message.message_id });
  await api("sendMessage", { chat_id: admin, text: (tur === "ok" ? "✅ Tasdiqlandi: " : "❌ Chiqarilmaydi: ") + gid });
  const q = { [gid]: tur === "ok" ? "ha" : "rad" };
  // Ko'rik yuborgan jadval ishi fayllarni hali push qilmagan bo'lishi mumkin — qaror saqlanib, qayta uriniladi
  if (tasdiqYoz(q) === false) {
    const k = JSON.parse((await KV.get("tasdiq_kutish")) || "{}");
    await KV.put("tasdiq_kutish", JSON.stringify({ ...k, ...q }), { expirationTtl: 2 * 86400 });
    console.log(`TASDIQ ${gid}: fayllar hali yo'q, keyinroq qayta uriniladi`);
  }
}

let oxirgiKutish = 0;
async function kutilayotganTasdiqlar() {
  if (Date.now() - oxirgiKutish < 2 * 60000) return;
  oxirgiKutish = Date.now();
  const k = JSON.parse((await KV.get("tasdiq_kutish")) || "{}");
  if (!Object.keys(k).length) return;
  git("fetch", "-q", "origin", "main");
  const qolgan = {};
  for (const [gid, q] of Object.entries(k)) {
    // fayllar hali push qilinmagan bo'lsa (masalan jadval ishi davom etyapti) — keyingi safar
    let bor = "";
    try { bor = git("grep", "-l", "-F", `"tasdiq_id": "${gid}"`, "FETCH_HEAD", "--", "navbat").trim(); } catch { bor = ""; }
    if (!bor) { qolgan[gid] = q; continue; }
    if (tasdiqYoz({ [gid]: q }) === false) console.log(`TASDIQ ${gid}: fayllar topilmadi (allaqachon yozilgan)`);
  }
  if (Object.keys(qolgan).length) await KV.put("tasdiq_kutish", JSON.stringify(qolgan), { expirationTtl: 2 * 86400 });
  else await KV.delete("tasdiq_kutish");
}

// ---------- imtihon vaqti: tugashiga oz qolganda ogohlantirish, tugaganda testni yakunlash ----------
async function imtihonVaqti() {
  for (const k of Object.keys(kv)) {
    if (!k.startsWith("s:")) continue;
    try { await worker.vaqt(env, k.slice(2)); } catch (e) { console.log("imtihon vaqti:", String(e.stack || e).slice(0, 300)); }
  }
}

// ---------- haftalik e'lon (Cloudflare cron o'rniga: yakshanba 19:00 Toshkent) ----------
async function cronTekshir() {
  const d = new Date();
  if (d.getUTCDay() !== 0 || d.getUTCHours() !== 14) return;
  const k = `cron:${d.toISOString().slice(0, 10)}`;
  if (await KV.get(k)) return;
  await KV.put(k, "1", { expirationTtl: 3 * 86400 });
  const ishlar = [];
  await worker.scheduled({}, env, { waitUntil: (p) => ishlar.push(p) });
  await Promise.allSettled(ishlar);
  console.log("Haftalik e'lon yuborildi");
}

// ---------- jadval zaxirasi: GitHub cron kechiksa yoki tushib qolsa, jadval.yml ni o'zimiz ishga tushiramiz ----------
// Toshkent 07:25–21:55 oralig'ida har :25 va :55 da (UTC 02:25–16:55).
async function jadvalTurtki() {
  const gh = process.env.GH_TOKEN, repo = process.env.GITHUB_REPOSITORY;
  if (!gh || !repo) return;
  const d = new Date();
  const h = d.getUTCHours(), m = d.getUTCMinutes();
  if (h < 2 || h > 16 || !((m >= 25 && m < 28) || (m >= 55 && m < 58))) return;
  const k = `jadval:${d.toISOString().slice(0, 13)}:${m < 40 ? 25 : 55}`;
  if (await KV.get(k)) return;
  await KV.put(k, "1", { expirationTtl: 86400 });
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/jadval.yml/dispatches`, {
    method: "POST",
    headers: { Authorization: `Bearer ${gh}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
    body: JSON.stringify({ ref: "main" }),
  }).catch((e) => ({ status: String(e) }));
  console.log(`Jadval ishga tushirildi (${k}): ${r.status}`);
}

// ---------- hammaga bir martalik xabar: bot/ommaviy.json { id, muddat, rasm, matn } ----------
// Har bir odamga bir marta: om:<id> = { uid: 1 }. Muddat o'tsa yuborilmaydi.
async function ommaviy() {
  const fp = path.join(ROOT, "bot", "ommaviy.json");
  if (!fs.existsSync(fp)) return;
  const o = JSON.parse(fs.readFileSync(fp, "utf8"));
  const k = `om:${o.id}`;
  const bor = JSON.parse((await KV.get(k)) || "{}");
  let fid = null, ok = 0, xato = 0, tarmoq = 0;
  for (const uid of USERS()) {
    if (Date.now() > Date.parse(o.muddat)) break;
    if (bor[uid]) continue;
    bor[uid] = 1; // avval belgilanadi va diskka yoziladi: ikki marta bormasin
    await KV.put(k, JSON.stringify(bor), { expirationTtl: 30 * 86400 });
    saqla();
    for (let n = 0; n < 3; n++) {
      const f = new FormData();
      f.set("chat_id", uid); f.set("caption", o.matn); f.set("parse_mode", "HTML");
      f.set("photo", fid || new Blob([fs.readFileSync(path.join(ROOT, o.rasm))], { type: "image/png" }), ...(fid ? [] : ["rasm.png"]));
      let r;
      try { r = await (await fetch(`${process.env.TG_API || "https://api.telegram.org"}/bot${TOKEN}/sendPhoto`, { method: "POST", body: f })).json(); }
      catch { tarmoq++; break; } // borgan bo'lishi mumkin, takrorlanmaydi
      if (r.error_code === 429) { await sleep(((r.parameters?.retry_after || 5) + 1) * 1000); continue; }
      if (r.ok) { ok++; fid = fid || r.result.photo.at(-1).file_id; } else xato++;
      break;
    }
    await sleep(60);
  }
  if (ok || xato || tarmoq) console.log(`OMMAVIY ${o.id}: yuborildi ${ok}, yetmadi ${xato} (botni bloklagan va b.), tarmoq ${tarmoq}`);
}
// Uzoq yuborishlar fonda, bir vaqtda bittadan ketadi: bot javob berishdan to'xtamaydi
let yuborilyapti = false;
function fonYuborish() {
  if (yuborilyapti) return;
  yuborilyapti = true;
  FON((async () => {
    try {
      await ommaviy();
      await worker.tong(env);
    } finally { yuborilyapti = false; }
  })());
}

// ---------- repo yangilandimi? (yangi test, savol, sertifikat natijalari) ----------
const BOSH = git("rev-parse", "HEAD").trim();
function yangilandimi() {
  try {
    git("fetch", "-q", "origin", "main");
    const ozg = git("diff", "--name-only", BOSH, "FETCH_HEAD").split("\n");
    return ozg.some((f) => /^(bot\/|testlar\/|kitob\/(testlar-2-qism|milliy-sertifikat-kimyo|ochiq-yozma)\.json$|kitob\/qoidalar\.txt$|kitob\/yechimlar\/|yuborilgan\/[^/]+\.json$)/.test(f));
  } catch (e) {
    console.log("fetch xatosi:", String(e.message).slice(0, 200));
    return false;
  }
}

// ---------- asosiy sikl ----------
let offset = 0;
let oxirgiSaqlash = Date.now();
let oxirgiTekshiruv = Date.now();
console.log(`Bot ishga tushdi, ${DAQIQA} daqiqa ishlaydi`);
await api("setMyCommands", { commands: [
  { command: "test", description: "Bugungi test (10 ta savol)" },
  { command: "mavzu", description: "Mavzu bo‘yicha test" },
  { command: "imtihon", description: "Milliy sertifikat variantlari" },
  { command: "natija", description: "Natijalarim" },
  { command: "reyting", description: "Haftalik reyting" },
  { command: "start", description: "Menyu" },
] });
// "Start" bosishdan oldin ko'rinadigan matn (≤ 512) va profil/ulashishdagi qisqa matn (≤ 120)
await api("setMyDescription", { description: "🧪 Kimyodan bepul testlar\n\n📝 Har kuni yangi 10 ta savol\n📚 58 mavzu bo‘yicha testlar\n🏛 Milliy sertifikat formatidagi to‘liq variantlar, yechimi bilan\n\nBoshlash uchun pastdagi tugmani bosing 👇" });
await api("setMyShortDescription", { short_description: "Kimyodan bepul testlar: kunlik, mavzu bo‘yicha va milliy sertifikat variantlari. Kanal: @kimyo_noldann" });
// Admin (kanal egasi) obuna tekshiruvisiz foydalanadi va /stat ko'ra oladi
if (!env.ADMIN_ID) { const a = await adminId(); if (a) env.ADMIN_ID = String(a); }
try { await eskiFayllar(); } catch (e) { console.log("eski fayllar:", String(e).slice(0, 300)); }

let kod = 0;
while (Date.now() < tugash) {
  const r = await api("getUpdates", { offset, timeout: 50, allowed_updates: ["message", "callback_query"] });
  if (!r.ok) {
    if (/webhook/i.test(r.description || "")) {
      console.log("Webhook o'rnatilgan — bot Cloudflare'da ishlayapti, bu ish to'xtaydi.");
      kod = 3;
      break;
    }
    // 409: boshqa getUpdates (masalan korik.py) bir lahzaga ishladi
    await sleep(r.error_code === 409 ? 2000 : 5000);
    continue;
  }
  for (const u of r.result) {
    offset = u.update_id + 1;
    try {
      const d = u.callback_query?.data || "";
      const msg = u.message;
      if (/^(ok|no):/.test(d)) await tasdiq(u.callback_query);
      else if (msg && msg.chat.type === "private" && (msg.photo || msg.document || msg.video) && msg.from.id === (await adminId()))
        await yuklash(msg);
      else
        await worker.fetch(
          new Request("https://lokal/webhook", {
            method: "POST",
            headers: { "X-Telegram-Bot-Api-Secret-Token": SECRET, "Content-Type": "application/json" },
            body: JSON.stringify(u),
          }),
          env,
        );
    } catch (e) {
      console.log("yangilanishda xato:", e.stack || e);
    }
  }
  // javoblar darhol faylga yoziladi: keyingi getUpdates ularni Telegram'dan o'chiradi, bot to'xtasa ham yo'qolmasin
  if (r.result.length) saqla();
  await imtihonVaqti();
  try { await worker.eslatma(env); } catch (e) { console.log("eslatma:", String(e.stack || e).slice(0, 300)); }
  fonYuborish();
  await cronTekshir();
  await jadvalTurtki();
  try { await kutilayotganTasdiqlar(); } catch (e) { console.log("kutilayotgan tasdiq:", String(e.stderr || e.message).slice(0, 200)); }
  if (Date.now() - oxirgiSaqlash > 60000) { saqla(); oxirgiSaqlash = Date.now(); }
  if (Date.now() - oxirgiTekshiruv > 10 * 60000) {
    oxirgiTekshiruv = Date.now();
    if (yangilandimi()) { console.log("Repo yangilandi — yangi ma'lumot bilan qayta ishga tushadi."); break; }
  }
}
// o'qilgan yangilanishlarni tasdiqlab qo'yamiz, keyingi ish ularni qayta olmasin
if (offset) await api("getUpdates", { offset, timeout: 0 });
if (fondagi.size) await Promise.race([Promise.allSettled([...fondagi]), sleep(240000)]);
saqla();
console.log("Tugadi");
process.exit(kod);
