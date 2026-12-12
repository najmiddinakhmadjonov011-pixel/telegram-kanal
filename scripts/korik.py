"""Tasdiqlash: ba'zi postlar kanalga chiqishidan oldin Najmiddinga botda ko'rsatiladi.

Postda "tasdiq": "kutilmoqda" va "tasdiq_id": "2026-12-11-nazariya" bo'lsa:
  1) vaqtidan KORIK_SOAT soat oldin shu tasdiq_id dagi barcha postlar (dars + quizlar) adminga
     botda shaxsiy xabar qilib yuboriladi, oxirida "✅ Tasdiqlash" / "❌ Chiqarmaslik" tugmalari;
  2) tugma bosilgani getUpdates orqali o'qiladi va postga "tasdiq": "ha" yoki "rad" yoziladi;
  3) yubor.py faqat "tasdiq" yo'q yoki "ha" bo'lgan postlarni kanalga yuboradi.
     "rad" bo'lganlar yuborilmay yuborilgan/ ga ko'chiriladi.

Admin: ADMIN_ID secret, bo'lmasa asosiy kanalni yaratgan (creator) foydalanuvchi.
Tugmani faqat o'sha admin bosa oladi. Admin botga kamida bir marta /start bosgan bo'lishi kerak.
"""
import datetime as dt
import html
import json
import os
from pathlib import Path

KORIK_SOAT = int(os.environ.get("KORIK_SOAT", "40"))


def admin_id(api, chat_id):
    a = "".join(os.environ.get("ADMIN_ID", "").split())
    if a:
        return int(a)
    for m in api("getChatAdministrators", {"chat_id": chat_id})["result"]:
        if m.get("status") == "creator":
            return m["user"]["id"]
    raise RuntimeError("kanal egasi topilmadi (ADMIN_ID secret qo'shing)")


def _matn(p):
    t = p["tur"]
    if t in ("matn", "rasm", "hujjat", "video"):
        return p.get("matn", "")
    if t == "quiz":
        qs = [p]
    elif t == "quizlar":
        qs = p["savollar"]
    else:
        return f"[{t}]"
    harf = "ABCD"
    qism = []
    for q in qs:
        v = "\n".join(f"{'✅' if i == q['togri'] else '▫️'} {harf[i]}) {html.escape(x)}"
                      for i, x in enumerate(q["variantlar"]))
        qism.append(f"📊 <b>Quiz:</b> {html.escape(q['savol'])}\n{v}\n💬 <i>{html.escape(q.get('izoh', ''))}</i>")
    return "\n\n".join(qism)


def korik_yubor(api, root, navbat, chat_id, hozir):
    """Vaqti yaqinlashgan, hali ko'rsatilmagan guruhlarni adminga yuboradi."""
    guruhlar = {}
    for f in sorted(navbat.glob("*.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        if p.get("tasdiq") == "kutilmoqda" and p.get("tasdiq_id"):
            guruhlar.setdefault(p["tasdiq_id"], []).append((f, p))
    admin = None
    for gid, postlar in guruhlar.items():
        if any(p.get("_korik") for _, p in postlar):
            continue
        vaqt = min(dt.datetime.fromisoformat(p["vaqt"]) for _, p in postlar)
        if vaqt - hozir > dt.timedelta(hours=KORIK_SOAT):
            continue
        admin = admin or admin_id(api, chat_id)
        for f, p in postlar:
            if p["tur"] == "rasm":
                d = {"chat_id": admin, "caption": _matn(p), "parse_mode": "HTML"}
                if p.get("tugma_url"):
                    d["reply_markup"] = json.dumps({"inline_keyboard": [[{"text": p["tugma_matn"], "url": p["tugma_url"]}]]})
                api("sendPhoto", d, files={"photo": root / p["fayl"]})
            else:
                api("sendMessage", {"chat_id": admin, "text": _matn(p), "parse_mode": "HTML",
                                    "disable_web_page_preview": True})
        soat = vaqt.astimezone(dt.timezone(dt.timedelta(hours=5))).strftime("%d.%m %H:%M")
        api("sendMessage", {"chat_id": admin, "parse_mode": "HTML",
                            "text": f"👆 <b>{gid}</b>: {len(postlar)} ta post, kanalga <b>{soat}</b> da chiqadi.\n"
                                    f"Tasdiqlamaguningizcha kanalga chiqmaydi.",
                            "reply_markup": {"inline_keyboard": [[
                                {"text": "✅ Tasdiqlash", "callback_data": f"ok:{gid}"[:64]},
                                {"text": "❌ Chiqarmaslik", "callback_data": f"no:{gid}"[:64]}]]}})
        for f, p in postlar:
            p["_korik"] = hozir.isoformat()
            f.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"KORIK {gid} -> admin")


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
    api("getUpdates", {"offset": upd[-1]["update_id"] + 1, "timeout": 0})  # o'qilganlarini o'chiradi
    for f in navbat.glob("*.json"):
        p = json.loads(f.read_text(encoding="utf-8"))
        if p.get("tasdiq_id") in qarorlar and p.get("tasdiq") == "kutilmoqda":
            p["tasdiq"] = qarorlar[p["tasdiq_id"]]
            f.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"TASDIQ {f.name}: {p['tasdiq']}")
