"""Tasdiqlash (DOIMIY QOIDA, 2026-12-16): @kimyo_noldann va @biokimyoatm ga HECH BIR post
Najmiddin botda tasdiqlamaguncha chiqmaydi.

  1) navbat/ dagi "tasdiq": "ha" yoki "rad" bo'lmagan har bir post tasdiq guruhiga kiradi:
     "tasdiq_id" bo'lsa o'sha (masalan "2026-12-17-nazariya"), bo'lmasa kun + kanal bo'yicha
     "2026-12-17-kimyo" (@kimyo_noldann, ikkala kanalga ketadiganlar ham) yoki "2026-12-17-bio"
     (faqat @biokimyoatm). Guruhning eng erta posti vaqtidan KORIK_SOAT soat oldin guruhdagi
     barcha postlar adminga botda shaxsiy xabar qilib yuboriladi, oxirida
     "✅ Tasdiqlash" / "❌ Chiqarmaslik" tugmalari. Faylga "tasdiq": "kutilmoqda" va "tasdiq_id" yoziladi.
  2) Tugma bosilgani (bot/poll.mjs yoki shu fayldagi getUpdates) postga "tasdiq": "ha" / "rad" yozadi.
  3) yubor.py FAQAT "tasdiq": "ha" bo'lgan postlarni kanalga yuboradi; "rad" — yuborilmay
     yuborilgan/ ga ko'chiriladi. Tasdiq kechiksa post kutadi va tasdiqdan keyingi soatlik ishda chiqadi.
  Har bir ko'rsatilgan guruh id si oxiriga "-DDHHMM" (ko'rik vaqti) qo'shiladi — id takrorlanmaydi, eski tugma
  keyinroq qo'shilgan yoki ko'chirilgan postni tasdiqlamaydi.

Admin: ADMIN_ID secret, bo'lmasa asosiy kanalni yaratgan (creator) foydalanuvchi.
Tugmani faqat o'sha admin bosa oladi. Admin botga kamida bir marta /start bosgan bo'lishi kerak.
"""
import datetime as dt
import html
import json
import os
import time
from pathlib import Path

KORIK_SOAT = int(os.environ.get("KORIK_SOAT", "24"))
TOSHKENT = dt.timezone(dt.timedelta(hours=5))
BIO = "@biokimyoatm"


def admin_id(api, chat_id):
    a = "".join(os.environ.get("ADMIN_ID", "").split())
    if a:
        return int(a)
    for m in api("getChatAdministrators", {"chat_id": chat_id})["result"]:
        if m.get("status") == "creator":
            return m["user"]["id"]
    raise RuntimeError("kanal egasi topilmadi (ADMIN_ID secret qo'shing)")


def tasdiqlanganmi(p):
    return p.get("tasdiq") == "ha"


def asosiy_guruh(p):
    """Post qaysi tasdiq guruhiga tushadi (tasdiq_id bo'lmasa: kun + kanal)."""
    if p.get("tasdiq_id"):
        return p["tasdiq_id"]
    sana = dt.datetime.fromisoformat(p["vaqt"]).astimezone(TOSHKENT).strftime("%Y-%m-%d")
    return f"{sana}-{'bio' if p.get('kanallar') == [BIO] else 'kimyo'}"


def _kanal_nomi(p):
    return " + ".join(p.get("kanallar") or ["@kimyo_noldann"])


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


def _korsat(api, root, admin, p):
    t = p["tur"]
    if t in ("rasm", "hujjat", "video") and (root / p["fayl"]).exists():
        method, kalit = {"rasm": ("sendPhoto", "photo"), "hujjat": ("sendDocument", "document"),
                         "video": ("sendVideo", "video")}[t]
        d = {"chat_id": admin, "caption": _matn(p), "parse_mode": "HTML"}
        if p.get("tugma_url"):
            d["reply_markup"] = json.dumps({"inline_keyboard": [[{"text": p["tugma_matn"], "url": p["tugma_url"]}]]})
        api(method, d, files={kalit: root / p["fayl"]})
        return
    matn = _matn(p)
    if t in ("rasm", "hujjat", "video"):
        matn = f"📎 <i>{html.escape(p.get('fayl', ''))} (fayl hali tayyor emas)</i>\n\n" + matn
    for q in _bolib(matn):
        api("sendMessage", {"chat_id": admin, "text": q, "parse_mode": "HTML", "disable_web_page_preview": True})


def korik_yubor(api, root, navbat, chat_id, hozir):
    """Vaqti yaqinlashgan, hali ko'rsatilmagan postlarni guruh-guruh adminga yuboradi."""
    band = set()  # allaqachon ko'rsatilgan (yoki qaror qilingan) guruhlar
    guruhlar = {}
    for f in sorted(navbat.glob("*.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        if p.get("_korik") or p.get("tasdiq") in ("ha", "rad"):
            if p.get("tasdiq_id"):
                band.add(p["tasdiq_id"])
            continue
        if dt.datetime.fromisoformat(p["vaqt"]) < hozir - dt.timedelta(hours=12):
            print(f"ESKI {f.name} (vaqti 12 soatdan ko'p o'tgan, ko'rsatilmaydi va chiqmaydi)")
            continue
        guruhlar.setdefault(asosiy_guruh(p), []).append((f, p))
    admin = None
    for gid, postlar in guruhlar.items():
        vaqt = min(dt.datetime.fromisoformat(p["vaqt"]) for _, p in postlar)
        if vaqt - hozir > dt.timedelta(hours=KORIK_SOAT):
            continue
        # Har bir ko'rik guruhi o'z vaqt belgisini oladi (2026-12-17): eski tugma (masalan, post ko'chirilgandan
        # keyin bosilgan) yangi, hali ko'rilmagan postlarni tasdiqlab yubormasligi uchun id hech qachon takrorlanmaydi.
        gid = f"{gid}-{hozir.astimezone(TOSHKENT):%d%H%M}"
        gid = gid[:61]  # callback_data ≤ 64 bayt
        admin = admin or admin_id(api, chat_id)
        royxat = []
        for f, p in sorted(postlar, key=lambda x: x[1]["vaqt"]):
            soat = dt.datetime.fromisoformat(p["vaqt"]).astimezone(TOSHKENT).strftime("%d.%m %H:%M")
            api("sendMessage", {"chat_id": admin, "parse_mode": "HTML",
                                "text": f"🕗 <b>{soat}</b> · {html.escape(_kanal_nomi(p))} · <code>{f.name}</code>"})
            _korsat(api, root, admin, p)
            royxat.append(f"• {soat} — {html.escape(_kanal_nomi(p))}")
            time.sleep(1)
        api("sendMessage", {"chat_id": admin, "parse_mode": "HTML",
                            "text": f"👆 <b>{gid}</b>: {len(postlar)} ta post\n" + "\n".join(royxat) +
                                    "\n\nTasdiqlamaguningizcha kanalga chiqmaydi.",
                            "reply_markup": {"inline_keyboard": [[
                                {"text": "✅ Tasdiqlash", "callback_data": f"ok:{gid}"[:64]},
                                {"text": "❌ Chiqarmaslik", "callback_data": f"no:{gid}"[:64]}]]}})
        for f, p in postlar:
            p["tasdiq"] = "kutilmoqda"
            p["tasdiq_id"] = gid
            p["_korik"] = hozir.isoformat()
            f.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"KORIK {gid} ({len(postlar)} ta) -> admin")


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
