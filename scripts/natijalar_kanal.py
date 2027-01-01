#!/usr/bin/env python3
"""bot/sertifikatlar.json dagi sertifikat natijalarini alohida kanalga yillar bo'yicha joylaydi.

Har bir yil: sarlavha; har bir bo'lim: sarlavha -> natijalar (kanaldan nusxa) -> tagida havola.
Oxirida mundarija (yillarga havola) yuboriladi va pin qilinadi.
Holat kanal/natijalar-kanal.json da saqlanadi: qayta ishga tushsa, joylangan bo'limlar takrorlanmaydi.

  TELEGRAM_TOKEN=... python3 scripts/natijalar_kanal.py @Biokimyoatmnatijalari
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOKEN = "".join(os.environ.get("TELEGRAM_TOKEN", "").split())
HOLAT = ROOT / "kanal" / "natijalar-kanal.json"
BOT = "yosh_kimyogar_bot"


def api(method, data):
    req = urllib.request.Request(f"https://api.telegram.org/bot{TOKEN}/{method}",
                                 data=json.dumps(data).encode(), headers={"Content-Type": "application/json"})
    for _ in range(8):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                j = json.load(r)
        except urllib.error.HTTPError as e:
            j = json.load(e)
            if e.code == 429:
                time.sleep(j.get("parameters", {}).get("retry_after", 10) + 2)
                continue
        if not j.get("ok"):
            raise RuntimeError(f"{method}: {j}")
        time.sleep(1.2)
        return j["result"]
    raise RuntimeError(f"{method}: juda ko'p 429")


def oraliq(s):
    ids = []
    for q in str(s).split(","):
        q = q.strip()
        if q:
            a, _, b = q.partition("-")
            ids.extend(range(int(a), int(b or a) + 1))
    return sorted(set(ids))


def main():
    kanal = sys.argv[1]
    nom = kanal.lstrip("@")
    me = api("getMe", {})
    m = api("getChatMember", {"chat_id": kanal, "user_id": me["id"]})
    if m["status"] != "administrator" or not m.get("can_post_messages", True):
        sys.exit(f"Bot {kanal} da admin emas yoki post joylay olmaydi (status: {m['status']})")

    sd = json.loads((ROOT / "bot" / "sertifikatlar.json").read_text(encoding="utf-8"))
    manba = sd["kanal"].lstrip("@")
    holat = json.loads(HOLAT.read_text(encoding="utf-8")) if HOLAT.exists() else {}
    holat.setdefault(kanal, {"yillar": {}, "bolimlar": {}})
    h = holat[kanal]

    def saqla():
        HOLAT.write_text(json.dumps(holat, ensure_ascii=False, indent=2), encoding="utf-8")

    for y in sorted(sd["yillar"], key=lambda y: int(y["yil"])):  # eskisidan yangisiga
        yil = str(y["yil"])
        jami = sum(len(oraliq(b["ids"])) for b in y["bolimlar"])
        if yil not in h["yillar"]:
            r = api("sendMessage", {"chat_id": kanal, "parse_mode": "HTML",
                                    "text": f"📅 <b>{yil}-YIL</b> — milliy sertifikat natijalari\n\n"
                                            f"BiokimyoATM o‘quvchilari · {jami} ta natija 🏅"})
            h["yillar"][yil] = r["message_id"]
            saqla()
        else:  # sarlavhadagi sonni yangilash
            try:
                api("editMessageText", {"chat_id": kanal, "message_id": h["yillar"][yil], "parse_mode": "HTML",
                                        "text": f"📅 <b>{yil}-YIL</b> — milliy sertifikat natijalari\n\n"
                                                f"BiokimyoATM o‘quvchilari · {jami} ta natija 🏅"})
            except RuntimeError as e:
                if "not modified" not in str(e):
                    print(f"Sarlavha yangilanmadi: {e}")
        for b in y["bolimlar"]:
            kalit = f"{yil}:{b['nomi']}"
            if kalit in h["bolimlar"]:
                continue
            ids = oraliq(b["ids"])
            # manba: kanal (standart) yoki adminning bot bilan shaxsiy chati (botga yuborilgan sertifikatlar)
            src = b.get("manba_chat") or b.get("kanal") or ("@" + manba)
            api("sendMessage", {"chat_id": kanal, "parse_mode": "HTML",
                                "text": f"🏅 <b>{b['nomi']}</b>\n📅 {yil}-yil · {len(ids)} ta"})
            for i in range(0, len(ids), 10):
                api("copyMessages", {"chat_id": kanal, "from_chat_id": src, "message_ids": ids[i:i + 10]})
                time.sleep(3)
            asl = (f"🔗 Asl post: <a href=\"https://t.me/{manba}/{ids[0]}\">t.me/{manba}/{ids[0]}</a>\n"
                   if src == "@" + manba else "")
            r = api("sendMessage", {
                "chat_id": kanal, "parse_mode": "HTML", "disable_web_page_preview": True,
                "text": asl + f"🧪🧬 Kanal: @{manba}\n🤖 Barcha natijalar va testlar: @{BOT}"})
            h["bolimlar"][kalit] = r["message_id"]
            saqla()
            print(f"Joylandi: {kalit} ({len(ids)} ta)")

    if not h.get("mundarija"):
        qator = [f"▫️ <a href=\"https://t.me/{nom}/{mid}\">{yil}-yil natijalari</a>"
                 for yil, mid in sorted(h["yillar"].items(), reverse=True)]
        r = api("sendMessage", {"chat_id": kanal, "parse_mode": "HTML", "disable_web_page_preview": True,
                                "text": "🏅 <b>BiokimyoATM o‘quvchilarining milliy sertifikat natijalari</b>\n\n"
                                        "Yilni tanlang 👇\n" + "\n".join(qator) +
                                        f"\n\n🧪🧬 @{manba} · 🤖 @{BOT}"})
        h["mundarija"] = r["message_id"]
        saqla()
        try:
            api("pinChatMessage", {"chat_id": kanal, "message_id": r["message_id"], "disable_notification": True})
        except RuntimeError as e:
            print(f"Pin bo'lmadi: {e}")
    print("Tayyor")


if __name__ == "__main__":
    main()
