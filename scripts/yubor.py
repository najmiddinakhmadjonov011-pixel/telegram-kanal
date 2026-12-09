#!/usr/bin/env python3
"""navbat/ papkasidagi vaqti kelgan postlarni Telegram kanalga yuboradi.

Har bir post — navbat/ ichidagi bitta .json fayl:
  {"vaqt": "2026-12-07T08:00:00+05:00", "tur": "matn", "matn": "..."}
  {"vaqt": "...", "tur": "quiz", "savol": "...", "variantlar": ["A","B","C","D"],
   "togri": 1, "izoh": "..."}
  {"vaqt": "...", "tur": "hujjat", "fayl": "navbat/fayllar/test.pdf", "matn": "izoh"}

Yuborilgan post yuborilgan/ papkasiga ko'chiriladi.
Ishlatish: python3 scripts/yubor.py [--hammasi-hozir FAYL]
"""
import datetime as dt
import json
import os
import shutil
import sys
import time
import urllib.request
import uuid
from pathlib import Path

TOKEN = "".join(os.environ.get("TELEGRAM_TOKEN", "").split())
CHAT_ID = "".join(os.environ.get("TELEGRAM_CHAT_ID", "").split())
OLDINDAN = dt.timedelta(minutes=int(os.environ.get("OLDINDAN_DAQIQA", "20")))
ROOT = Path(__file__).resolve().parent.parent
NAVBAT = ROOT / "navbat"
YUBORILGAN = ROOT / "yuborilgan"


def api(method, data=None, files=None):
    url = f"https://api.telegram.org/bot{TOKEN}/{method}"
    if files:
        chegara = uuid.uuid4().hex
        tana = b""
        for k, v in (data or {}).items():
            tana += (f"--{chegara}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n"
                     f"{v}\r\n").encode()
        for k, yol in files.items():
            tana += (f"--{chegara}\r\nContent-Disposition: form-data; name=\"{k}\"; "
                     f"filename=\"{Path(yol).name}\"\r\nContent-Type: application/octet-stream\r\n\r\n").encode()
            tana += Path(yol).read_bytes() + b"\r\n"
        tana += f"--{chegara}--\r\n".encode()
        req = urllib.request.Request(url, data=tana, headers={
            "Content-Type": f"multipart/form-data; boundary={chegara}"})
    else:
        req = urllib.request.Request(url, data=json.dumps(data).encode(),
                                     headers={"Content-Type": "application/json"})
    for urinish in range(4):  # tarmoq uzilsa qayta urinadi
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                javob = json.load(r)
            break
        except urllib.error.HTTPError as e:
            javob = json.load(e)
            if e.code == 429:  # juda tez yuborildi — Telegram aytgan vaqtcha kutamiz
                time.sleep(javob.get("parameters", {}).get("retry_after", 5) + 1)
                continue
            break
        except (urllib.error.URLError, ConnectionError, TimeoutError) as e:
            if urinish == 3:
                raise
            print(f"Tarmoq xatosi ({e}), {5 * (urinish + 1)} s dan keyin qayta urinish")
            time.sleep(5 * (urinish + 1))
    if not javob.get("ok"):
        raise RuntimeError(f"{method}: {javob}")
    return javob


def yubor(post):
    tur = post["tur"]
    if tur == "matn":
        api("sendMessage", {"chat_id": CHAT_ID, "text": post["matn"], "parse_mode": "HTML",
                            "disable_web_page_preview": True})
    elif tur == "quiz":
        d = {"chat_id": CHAT_ID, "question": post["savol"], "type": "quiz",
             "options": [{"text": v} for v in post["variantlar"]],
             "correct_option_id": post["togri"], "is_anonymous": True}
        if post.get("izoh"):
            d["explanation"] = post["izoh"]
        if post.get("oldin_matn"):
            api("sendMessage", {"chat_id": CHAT_ID, "text": post["oldin_matn"], "parse_mode": "HTML"})
        api("sendPoll", d)
    elif tur == "quizlar":
        # Bir nechta quiz ketma-ket. Xato bo'lsa, qayerda to'xtagani faylga yoziladi
        # va keyingi urinishda o'sha joydan davom etadi.
        boshla = post.get("_yuborildi", 0)
        if not post.get("_kirish") and post.get("oldin_matn"):
            api("sendMessage", {"chat_id": CHAT_ID, "text": post["oldin_matn"], "parse_mode": "HTML"})
            post["_kirish"] = True
            time.sleep(2)
        jami = len(post["savollar"])
        for i in range(boshla, jami):
            q = post["savollar"][i]
            d = {"chat_id": CHAT_ID, "question": f"{post.get('daraja', '')} {i + 1}/{jami}. {q['savol']}".strip(),
                 "type": "quiz", "options": [{"text": v} for v in q["variantlar"]],
                 "correct_option_id": q["togri"], "is_anonymous": True}
            if q.get("izoh"):
                d["explanation"] = q["izoh"]
            try:
                api("sendPoll", d)
            except Exception:
                post["_yuborildi"] = i
                raise
            time.sleep(3)
    elif tur == "sorovnoma":
        # Oddiy (viktorina emas) so'rovnoma
        api("sendPoll", {"chat_id": CHAT_ID, "question": post["savol"],
                         "options": [{"text": v} for v in post["variantlar"]],
                         "is_anonymous": True,
                         "allows_multiple_answers": bool(post.get("kop_javob", False))})
    elif tur == "tahrir":
        # Kanaldagi bot yuborgan xabarni tahrirlash
        api("editMessageText", {"chat_id": CHAT_ID, "message_id": int(post["message_id"]),
                                "text": post["matn"], "parse_mode": "HTML",
                                "disable_web_page_preview": True})
    elif tur == "hujjat":
        api("sendDocument", {"chat_id": CHAT_ID, "caption": post.get("matn", ""),
                             "parse_mode": "HTML"}, files={"document": ROOT / post["fayl"]})
    else:
        raise ValueError(f"Noma'lum tur: {tur}")


def main():
    if not TOKEN or not CHAT_ID:
        sys.exit("TELEGRAM_TOKEN yoki TELEGRAM_CHAT_ID secret topilmadi")
    hozir = dt.datetime.now(dt.timezone.utc)
    majburiy = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == "--hammasi-hozir" else None
    postlar = []
    for f in sorted(NAVBAT.glob("*.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        vaqt = dt.datetime.fromisoformat(p["vaqt"])
        if (majburiy and f.name == Path(majburiy).name) or (not majburiy and vaqt <= hozir + OLDINDAN):
            postlar.append((vaqt, f, p))
    postlar.sort(key=lambda x: x[0])
    print(f"Yuboriladigan postlar: {len(postlar)}")
    xatolar = 0
    YUBORILGAN.mkdir(exist_ok=True)
    for vaqt, f, p in postlar:
        try:
            try:
                yubor(p)
            except Exception:
                if "_yuborildi" in p or "_kirish" in p:
                    f.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
                raise
            print(f"OK  {f.name}")
            shutil.move(str(f), YUBORILGAN / f.name)
            if p.get("tur") == "hujjat" and (ROOT / p["fayl"]).exists():
                (YUBORILGAN / "fayllar").mkdir(exist_ok=True)
                shutil.move(str(ROOT / p["fayl"]), YUBORILGAN / "fayllar" / Path(p["fayl"]).name)
        except Exception as e:  # bitta xato qolganlarini to'xtatmasin
            xatolar += 1
            print(f"XATO {f.name}: {e}")
        time.sleep(2)
    if xatolar:
        sys.exit(1)


if __name__ == "__main__":
    main()
