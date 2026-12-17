"""Tasdiqlash (DOIMIY QOIDA, 2026-12-16): @kimyo_noldann va @biokimyoatm ga HECH BIR post
Najmiddin botda tasdiqlamaguncha chiqmaydi.

  1) HAR BIR POST ALOHIDA (Najmiddin, 2026-12-17: "Haftalik hammasini menga alohidadan tashla va tasdiqlash ham
     alohida bo'lsin"): navbat/ dagi "tasdiq": "ha" yoki "rad" bo'lmagan, sanasi bugundan KORIK_KUN (7) kun
     ichida bo'lgan har bir post (birinchi marta butun hafta, keyin har kuni yangi kunning postlari) adminga botda alohida yuboriladi: sarlavha (vaqt, kanal, fayl), post o'zi va
     shu postning o'z "✅ Tasdiqlash" / "❌ Chiqarmaslik" tugmalari. Guruh tasdig'i yo'q.
     Faylga "tasdiq": "kutilmoqda", "tasdiq_id" (= fayl nomi + "-DDHHMM" ko'rik vaqti, takrorlanmaydi)
     va "_korik_iz" (ko'rsatilgan mazmunning izi) yoziladi.
  2) Tugma bosilgani (bot/poll.mjs yoki shu fayldagi getUpdates) postga "tasdiq": "ha" / "rad" yozadi.
  3) yubor.py FAQAT "tasdiq": "ha" bo'lgan va ko'rsatilgandan keyin o'zgarmagan (izi mos) postlarni yuboradi;
     "rad" — yuborilmay yuborilgan/ ga ko'chiriladi. Tasdiqdan keyin matni, vaqti, fayli yoki kanali o'zgargan
     post tasdiqsiz hisoblanadi va adminga qayta ko'rsatiladi. Tasdiq kechiksa post kutadi.

Admin: ADMIN_ID secret, bo'lmasa asosiy kanalni yaratgan (creator) foydalanuvchi.
Tugmani faqat o'sha admin bosa oladi. Admin botga kamida bir marta /start bosgan bo'lishi kerak.
"""
import datetime as dt
import hashlib
import html
import json
import os
import time
from pathlib import Path

KORIK_KUN = int(os.environ.get("KORIK_KUN", "7"))  # bugundan 7 kun oldinga (kun-kun, butun kun birga)
TOSHKENT = dt.timezone(dt.timedelta(hours=5))
BIO = "@biokimyoatm"
# PAUZA (Najmiddin, 2026-12-17: "Biokimyo atmni uzib qo'y hammayoqdan"): bu kanallarga hech narsa
# yuborilmaydi va forward ham qilinmaydi. Qayta yoqish: PAUZADAGI_KANALLAR="" (bo'sh) yoki shu ro'yxatdan olib tashlash.
PAUZA = {x.strip() for x in os.environ.get("PAUZADAGI_KANALLAR", BIO).split(",") if x.strip()}


def faol_kanallar(kanallar):
    return [x for x in kanallar if x not in PAUZA]


def admin_id(api, chat_id):
    a = "".join(os.environ.get("ADMIN_ID", "").split())
    if a:
        return int(a)
    for m in api("getChatAdministrators", {"chat_id": chat_id})["result"]:
        if m.get("status") == "creator":
            return m["user"]["id"]
    raise RuntimeError("kanal egasi topilmadi (ADMIN_ID secret qo'shing)")


XIZMAT = ("tasdiq", "tasdiq_id", "_korik", "_korik_iz")


def iz(p, root=None):
    """Ko'rsatilgan post mazmunining izi (tasdiq maydonlarisiz; fayl bo'lsa uning baytlari ham)."""
    def norm(x):  # bot/poll.mjs (JS) qayta yozganda 2.0 -> 2 bo'lib qoladi
        if isinstance(x, float) and x.is_integer():
            return int(x)
        if isinstance(x, dict):
            return {k: norm(v) for k, v in x.items()}
        if isinstance(x, list):
            return [norm(v) for v in x]
        return x
    toza = norm({k: v for k, v in p.items() if k not in XIZMAT})
    h = hashlib.sha256(json.dumps(toza, ensure_ascii=False, sort_keys=True).encode())
    f = (root or Path(__file__).resolve().parent.parent) / p["fayl"] if p.get("fayl") else None
    if f and f.exists():
        h.update(f.read_bytes())
    return h.hexdigest()[:16]


def ozgargan(p, root=None):
    return bool(p.get("_korik_iz")) and p["_korik_iz"] != iz(p, root)


def tasdiqlanganmi(p, root=None):
    return p.get("tasdiq") == "ha" and not ozgargan(p, root)


def asosiy_guruh(p):
    """Post qaysi tasdiq guruhiga tushadi (tasdiq_id bo'lmasa: kun + kanal)."""
    if p.get("tasdiq_id"):
        return p["tasdiq_id"]
    sana = dt.datetime.fromisoformat(p["vaqt"]).astimezone(TOSHKENT).strftime("%Y-%m-%d")
    return f"{sana}-{'bio' if p.get('kanallar') == [BIO] else 'kimyo'}"


def _kanal_nomi(p):
    return " + ".join(faol_kanallar(p.get("kanallar") or ["@kimyo_noldann"])) or "(pauzadagi kanal — chiqmaydi)"


def _matn(p):
    t = p["tur"]
    if t in ("matn", "rasm", "hujjat", "video"):
        return p.get("matn", "")
    if t == "tahrir":
        return f"✏️ <i>Kanaldagi {p.get('message_id')}-xabar shu matnga o'zgartiriladi:</i>\n\n" + p.get("matn", "")
    if t == "video_tahrir":
        return "✏️ <i>Oxirgi video izohi shu matnga o'zgartiriladi:</i>\n\n" + p.get("matn", "")
    if t == "sorovnoma":
        return f"📊 <b>So'rovnoma:</b> {html.escape(p['savol'])}\n" + "\n".join(f"▫️ {html.escape(v)}" for v in p["variantlar"])
    if t == "quiz":
        qs = [p]
    elif t == "quizlar":
        qs = p["savollar"]
    else:
        return f"[{t}]"
    harf = "ABCD"
    qism = [p["oldin_matn"]] if p.get("oldin_matn") else []
    for q in qs:
        v = "\n".join(f"{'✅' if i == q['togri'] else '▫️'} {harf[i]}) {html.escape(x)}"
                      for i, x in enumerate(q["variantlar"]))
        qism.append(f"📊 <b>Quiz:</b> {html.escape(q['savol'])}\n{v}\n💬 <i>{html.escape(q.get('izoh', ''))}</i>")
    return "\n\n".join(qism)


def _bolib(matn, n=4000):
    """Telegram 4096 belgidan uzun matnni qismlarga bo'ladi (bo'sh qatorlar bo'yicha)."""
    qismlar, joriy = [], ""
    for b in matn.split("\n\n"):
        if joriy and len(joriy) + len(b) + 2 > n:
            qismlar.append(joriy)
            joriy = b
        else:
            joriy = f"{joriy}\n\n{b}" if joriy else b
    return [q for q in qismlar + [joriy] if q] or ["(bo'sh)"]


def fayl_yukla(root, p):
    """Video "fayl_url" bilan berilgan (masalan Instagram reel) va fayl repoda yo'q bo'lsa, uni yuklab oladi.
    Instagram havolalari ~2-3 kunda eskiradi, shuning uchun ko'rikdan oldin (va reel_yukla.yml da) darhol yuklanadi."""
    f = root / p["fayl"] if p.get("fayl") else None
    if not f or f.exists() or not p.get("fayl_url"):
        return False
    import urllib.request
    f.parent.mkdir(parents=True, exist_ok=True)
    so = urllib.request.Request(p["fayl_url"], headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(so, timeout=120) as r:
        f.write_bytes(r.read())
    return True


def _korsat(api, root, admin, p, tugmalar):
    """Postni adminga ko'rsatadi; tasdiq tugmalari postning oxirgi xabariga qo'yiladi."""
    t = p["tur"]
    try:
        fayl_yukla(root, p)
    except Exception as e:  # yuklanmasa ham ko'rik matn bilan boradi
        print(f"Fayl yuklanmadi ({p.get('fayl')}): {e}")
    qatorlar = [tugmalar]
    if p.get("tugma_url"):
        qatorlar.insert(0, [{"text": p["tugma_matn"], "url": p["tugma_url"]}])
    if t in ("rasm", "hujjat", "video") and (root / p["fayl"]).exists():
        method, kalit = {"rasm": ("sendPhoto", "photo"), "hujjat": ("sendDocument", "document"),
                         "video": ("sendVideo", "video")}[t]
        d = {"chat_id": admin, "caption": _matn(p), "parse_mode": "HTML",
             "reply_markup": json.dumps({"inline_keyboard": qatorlar})}
        api(method, d, files={kalit: root / p["fayl"]})
        return
    matn = _matn(p)
    if t in ("rasm", "hujjat", "video"):
        matn = f"📎 <i>{html.escape(p.get('fayl', ''))} (fayl hali tayyor emas)</i>\n\n" + matn
    qismlar = _bolib(matn)
    for i, q in enumerate(qismlar):
        d = {"chat_id": admin, "text": q, "parse_mode": "HTML", "disable_web_page_preview": True}
        if i == len(qismlar) - 1:
            d["reply_markup"] = {"inline_keyboard": qatorlar}
        api("sendMessage", d)


def korik_yubor(api, root, navbat, chat_id, hozir):
    """Sanasi KORIK_KUN kun ichida bo'lgan, hali ko'rsatilmagan postlarni adminga BITTADAN, o'z tugmalari bilan yuboradi."""
    admin = None
    sanoq = 0
    for f in sorted(navbat.glob("*.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        qayta = False
        if p.get("tasdiq") in ("kutilmoqda", "ha") and ozgargan(p, root):
            # ko'rsatilgandan keyin o'zgargan — eski tasdiq/tugma endi bu postga tegishli emas
            for k in XIZMAT:
                p.pop(k, None)
            qayta = True
        if p.get("_korik") or p.get("tasdiq") in ("ha", "rad"):
            continue
        vaqt = dt.datetime.fromisoformat(p["vaqt"])
        if vaqt < hozir - dt.timedelta(hours=12):
            print(f"ESKI {f.name} (vaqti 12 soatdan ko'p o'tgan, ko'rsatilmaydi va chiqmaydi)")
            continue
        if (vaqt.astimezone(TOSHKENT).date() - hozir.astimezone(TOSHKENT).date()).days > KORIK_KUN:
            continue
        gid = f"{f.stem}-{hozir.astimezone(TOSHKENT):%d%H%M}"[:61]  # callback_data ≤ 64 bayt
        admin = admin or admin_id(api, chat_id)
        soat = vaqt.astimezone(TOSHKENT).strftime("%d.%m %H:%M")
        hafta = "Du Se Ch Pa Ju Sh Ya".split()[vaqt.astimezone(TOSHKENT).weekday()]
        bosh = "✏️ <b>O‘ZGARGAN, qayta tasdiqlang</b>\n" if qayta else ""
        api("sendMessage", {"chat_id": admin, "parse_mode": "HTML",
                            "text": bosh +
                                    f"🕗 <b>{hafta} {soat}</b> · {html.escape(_kanal_nomi(p))}\n<code>{f.name}</code>"})
        tugmalar = [{"text": "✅ Tasdiqlash", "callback_data": f"ok:{gid}"[:64]},
                    {"text": "❌ Chiqarmaslik", "callback_data": f"no:{gid}"[:64]}]
        try:
            _korsat(api, root, admin, p, tugmalar)
        except RuntimeError as e:
            # 2026-12-17: bitta buzuq post butun ishni to'xtatib, oldingi postlar har 30 daqiqada qayta-qayta
            # yuborilgan edi. Endi xato post ham belgilanadi va xatosi bilan ko'rsatiladi — takror yuborilmaydi.
            print(f"KORIK XATO {f.name}: {e}")
            api("sendMessage", {"chat_id": admin, "reply_markup": {"inline_keyboard": [tugmalar]},
                                "text": f"⚠️ Bu postni Telegram ko'rsata olmadi ({str(e)[:200]}). Kanalga ham chiqmaydi — "
                                        f"tuzatish kerak. Fayl: {f.name}"})
        p["tasdiq"] = "kutilmoqda"
        p["tasdiq_id"] = gid
        p["_korik"] = hozir.isoformat()
        p["_korik_iz"] = iz(p, root)
        f.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"KORIK {f.name} -> admin")
        sanoq += 1
        time.sleep(1.5)
    if sanoq:
        api("sendMessage", {"chat_id": admin, "parse_mode": "HTML",
                            "text": f"👆 {sanoq} ta post yuborildi. Har birining tagidagi tugmani bosing — "
                                    "tasdiqlanmagan post kanalga chiqmaydi."})


def tasdiqlarni_oqi(api, navbat, chat_id):
    """Bosilgan tugmalarni o'qiydi (webhook o'rnatilmagan bo'lsa). Xato bo'lsa jim o'tadi."""
    try:
        upd = api("getUpdates", {"timeout": 0, "allowed_updates": ["callback_query"]})["result"]
    except RuntimeError as e:
        print(f"getUpdates ishlamadi (webhook o'rnatilgan bo'lishi mumkin): {e}")
        return
    if not upd:
        return
    admin = admin_id(api, chat_id)
    qarorlar = {}
    for u in upd:
        cb = u.get("callback_query")
        if not cb or ":" not in cb.get("data", ""):
            continue
        tur, gid = cb["data"].split(":", 1)
        if tur not in ("ok", "no"):
            continue
        if cb["from"]["id"] != admin:
            api("answerCallbackQuery", {"callback_query_id": cb["id"], "text": "Faqat admin tasdiqlay oladi"})
            continue
        qarorlar[gid] = "ha" if tur == "ok" else "rad"
        try:
            api("answerCallbackQuery", {"callback_query_id": cb["id"]})
            api("editMessageReplyMarkup", {"chat_id": cb["message"]["chat"]["id"],
                                           "message_id": cb["message"]["message_id"]})
            api("sendMessage", {"chat_id": admin, "text": ("✅ Tasdiqlandi: " if tur == "ok" else "❌ Chiqarilmaydi: ") + gid})
        except RuntimeError as e:  # eskirgan tugma — qaror baribir yoziladi
            print(f"callback javobi: {e}")
    # o'qilganlarini o'chiradi — faqat hammasi ok:/no: bo'lsa (boshqa tugmalar bot/poll.mjs ga qolsin)
    if all((u.get("callback_query") or {}).get("data", "")[:3] in ("ok:", "no:") for u in upd):
        api("getUpdates", {"offset": upd[-1]["update_id"] + 1, "timeout": 0})
    for f in navbat.glob("*.json"):
        p = json.loads(f.read_text(encoding="utf-8"))
        if p.get("tasdiq_id") in qarorlar and p.get("tasdiq") == "kutilmoqda":
            p["tasdiq"] = qarorlar[p["tasdiq_id"]]
            f.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"TASDIQ {f.name}: {p['tasdiq']}")
