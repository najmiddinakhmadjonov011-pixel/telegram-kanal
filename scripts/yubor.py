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


ASOSIY_IMZO = "@kimyo_noldann"


def kanallar_royxati(post):
    """Post qaysi kanallarga ketadi: post["kanallar"] bo'lsa o'sha, aks holda asosiy + qo'shimchalar.
    Asosiy kanal doim birinchi: boshqa kanallarga undan forward qilinadi."""
    if post.get("kanallar"):
        k = list(post["kanallar"])
    else:
        qosh = [k.strip() for k in os.environ.get("QOSHIMCHA_KANALLAR", "").split(",") if k.strip()]
        k = [CHAT_ID] + [x for x in qosh if x != CHAT_ID]
    import korik
    k = korik.faol_kanallar(k)  # PAUZA: @biokimyoatm ga hech narsa ketmaydi (korik.PAUZA)
    if CHAT_ID in k:
        k.remove(CHAT_ID)
        k.insert(0, CHAT_ID)
    return k


TAHRIR_TURLARI = ("tahrir", "video_tahrir")


def forward_qilinadimi(post, chat):
    """Asosiy kanalga ham ketgan post boshqa kanalga nusxa emas, forward (peresylka) qilinadi.
    Nusxa kerak bo'lsa postga "nusxa": true qo'shiladi."""
    return (chat != CHAT_ID and CHAT_ID in kanallar_royxati(post)
            and post["tur"] not in TAHRIR_TURLARI and not post.get("nusxa"))


def forward(post, chat, holatlar, tugadi):
    asosiy = holatlar.get(CHAT_ID, {})
    ids = asosiy.get("ids")
    if CHAT_ID not in tugadi or not ids:
        raise RuntimeError(f"avval {CHAT_ID} ga yuborilishi kerak (forward uchun)")
    api("forwardMessages", {"from_chat_id": CHAT_ID, "chat_id": chat, "message_ids": ids})


_MUHOKAMA = {}


def chat_hal(chat):
    """"muhokama:@kanal" -> kanalning muhokama (discussion) guruhi chat_id si.
    Bot o'sha guruhda a'zo (admin) bo'lishi kerak."""
    if not str(chat).startswith("muhokama:"):
        return chat
    kanal = chat.split(":", 1)[1]
    if kanal not in _MUHOKAMA:
        r = api("getChat", {"chat_id": kanal})["result"]
        if not r.get("linked_chat_id"):
            raise RuntimeError(f"{kanal} ga muhokama guruhi ulanmagan")
        _MUHOKAMA[kanal] = r["linked_chat_id"]
    return _MUHOKAMA[kanal]


def moslash(matn, chat):
    # Boshqa kanalda imzo va havolalar o'sha kanalning o'ziga almashtiriladi
    if chat != CHAT_ID and chat.startswith("@"):
        return matn.replace(ASOSIY_IMZO, chat)
    return matn


def yubor(post, chat, holat):
    """holat — shu kanal uchun yuborish holati (qayta urinishda davom ettirish uchun)."""
    tur = post["tur"]
    nom = chat.split(":", 1)[1] if str(chat).startswith("muhokama:") else chat
    m = lambda t: moslash(t, nom)
    chat = chat_hal(chat)

    def yub(method, data, files=None):
        """Yuboradi va xabar raqamini holatga yozadi (keyin forward/tahrir uchun)."""
        r = api(method, data, files)
        holat.setdefault("ids", []).append(r["result"]["message_id"])
        return r

    if tur == "matn":
        matn = m(post["matn"])
        # @kimyo_noldann dan boshqa kanalga nusxa qilingan matn (kimyo yangiliklari) —
        # oxiriga asosiy kimyo kanali havolasi qo'shiladi
        if chat != CHAT_ID and CHAT_ID in post.get("kanallar", []):
            matn += f"\n👉 {CHAT_ID}"
        yub("sendMessage", {"chat_id": chat, "text": matn, "parse_mode": "HTML",
                            "disable_web_page_preview": True})
    elif tur == "quiz":
        d = {"chat_id": chat, "question": post["savol"], "type": "quiz",
             "options": [{"text": v} for v in post["variantlar"]],
             "correct_option_id": post["togri"], "is_anonymous": True}
        if post.get("izoh"):
            d["explanation"] = post["izoh"]
        if post.get("oldin_matn"):
            yub("sendMessage", {"chat_id": chat, "text": m(post["oldin_matn"]), "parse_mode": "HTML"})
        yub("sendPoll", d)
    elif tur == "quizlar":
        # Bir nechta quiz ketma-ket. Xato bo'lsa, qayerda to'xtagani holatga yoziladi
        # va keyingi urinishda o'sha joydan davom etadi.
        if not holat.get("kirish") and post.get("oldin_matn"):
            yub("sendMessage", {"chat_id": chat, "text": m(post["oldin_matn"]), "parse_mode": "HTML"})
            holat["kirish"] = True
            time.sleep(2)
        jami = len(post["savollar"])
        for i in range(holat.get("n", 0), jami):
            q = post["savollar"][i]
            d = {"chat_id": chat, "question": f"{post.get('daraja', '')} {i + 1}/{jami}. {q['savol']}".strip(),
                 "type": "quiz", "options": [{"text": v} for v in q["variantlar"]],
                 "correct_option_id": q["togri"], "is_anonymous": True}
            if q.get("izoh"):
                d["explanation"] = q["izoh"]
            yub("sendPoll", d)
            holat["n"] = i + 1
            time.sleep(3)
    elif tur == "sorovnoma":
        yub("sendPoll", {"chat_id": chat, "question": post["savol"],
                         "options": [{"text": v} for v in post["variantlar"]],
                         "is_anonymous": True,
                         "allows_multiple_answers": bool(post.get("kop_javob", False))})
    elif tur == "tahrir":
        api("editMessageText", {"chat_id": chat, "message_id": int(post["message_id"]),
                                "text": m(post["matn"]), "parse_mode": "HTML",
                                "disable_web_page_preview": True})
    elif tur == "rasm":
        # Rasm + izoh (savol, variantlar, spoyler ichida javob). Izoh ≤ 1024 belgi.
        # Ixtiyoriy: "tugma_matn" + "tugma_url" — rasm (va video) tagida havola tugmasi; "pin": true — pin qilinadi.
        d = {"chat_id": chat, "caption": m(post.get("matn", "")), "parse_mode": "HTML"}
        if post.get("tugma_url"):
            d["reply_markup"] = json.dumps({"inline_keyboard": [[{"text": post["tugma_matn"], "url": post["tugma_url"]}]]})
        r = yub("sendPhoto", d, files={"photo": ROOT / post["fayl"]})
        if post.get("pin"):
            try:
                api("pinChatMessage", {"chat_id": chat, "message_id": r["result"]["message_id"],
                                       "disable_notification": True})
            except RuntimeError as e:
                print(f"Pin bo'lmadi: {e}")
    elif tur == "video":
        # Video (reel) + izoh. Izoh ≤ 1024 belgi, video ≤ 50 MB.
        # "fayl_url" berilsa va fayl repoda bo'lmasa, video avval o'sha havoladan yuklab olinadi
        # (masalan Instagram'dagi tayyor reel).
        if post.get("fayl_url") and not (ROOT / post["fayl"]).exists():
            (ROOT / post["fayl"]).parent.mkdir(parents=True, exist_ok=True)
            so = urllib.request.Request(post["fayl_url"], headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(so, timeout=120) as r:
                (ROOT / post["fayl"]).write_bytes(r.read())
        r = yub("sendVideo", {"chat_id": chat, "caption": m(post.get("matn", "")),
                          "parse_mode": "HTML", "supports_streaming": "true",
                          "width": post.get("eni", 720), "height": post.get("boyi", 1280),
                          **({"reply_markup": json.dumps({"inline_keyboard": [[{"text": post["tugma_matn"],
                                                                                 "url": post["tugma_url"]}]]})}
                             if post.get("tugma_url") else {})},
            files={"video": ROOT / post["fayl"]})
        holat["message_id"] = r["result"]["message_id"]  # keyin tahrirlash uchun
    elif tur == "video_tahrir":
        # Kanaldagi oxirgi video postning izohini (va tugmasini) yangilaydi.
        # message_id saqlanmagan eski postlar uchun: sinov xabari bilan oxirgi id topiladi,
        # so'ng orqaga qarab davomiyligi mos keladigan video qidiriladi.
        tugma = {"inline_keyboard": [[{"text": post["tugma_matn"], "url": post["tugma_url"]}]]}
        mid = post.get("message_ids", {}).get(chat)
        if not mid:
            sinov = api("sendMessage", {"chat_id": chat, "text": "·", "disable_notification": True})
            oxirgi = sinov["result"]["message_id"]
            api("deleteMessage", {"chat_id": chat, "message_id": oxirgi})
            for nomzod in range(oxirgi - 1, oxirgi - 8, -1):
                try:
                    r = api("editMessageReplyMarkup", {"chat_id": chat, "message_id": nomzod,
                                                       "reply_markup": tugma})["result"]
                except RuntimeError:
                    continue
                if abs(r.get("video", {}).get("duration", -9) - post["davomiylik"]) <= 1:
                    mid = nomzod
                    break
                api("editMessageReplyMarkup", {"chat_id": chat, "message_id": nomzod,
                                               "reply_markup": {"inline_keyboard": []}})
            if not mid:
                raise RuntimeError("video post topilmadi")
        api("editMessageCaption", {"chat_id": chat, "message_id": mid, "caption": m(post["matn"]),
                                   "parse_mode": "HTML", "reply_markup": tugma})
        holat["message_id"] = mid
    elif tur == "hujjat":
        yub("sendDocument", {"chat_id": chat, "caption": m(post.get("matn", "")),
                             "parse_mode": "HTML"}, files={"document": ROOT / post["fayl"]})
    else:
        raise ValueError(f"Noma'lum tur: {tur}")


def main():
    if not TOKEN or not CHAT_ID:
        sys.exit("TELEGRAM_TOKEN yoki TELEGRAM_CHAT_ID secret topilmadi")
    hozir = dt.datetime.now(dt.timezone.utc)
    majburiy = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == "--hammasi-hozir" else None
    import korik  # tasdiqlash: HAR BIR post avval adminga botda ko'rsatiladi (korik.py)
    try:
        korik.tasdiqlarni_oqi(api, NAVBAT, CHAT_ID)
        korik.korik_yubor(api, ROOT, NAVBAT, CHAT_ID, hozir)
    except Exception as e:  # ko'rik xatosi bo'lsa ham tasdiqlanmagan post baribir chiqmaydi
        print(f"KORIK XATO: {e}")
    postlar = []
    YUBORILGAN.mkdir(exist_ok=True)
    for f in sorted(NAVBAT.glob("*.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        vaqt = dt.datetime.fromisoformat(p["vaqt"])
        if p.get("tasdiq") == "rad":
            shutil.move(str(f), YUBORILGAN / f.name)
            print(f"RAD  {f.name} (admin chiqarmaslikni tanladi)")
            continue
        # DOIMIY QOIDA: Najmiddin tasdiqlamagan post hech qachon chiqmaydi (--hammasi-hozir bilan ham)
        if not korik.tasdiqlanganmi(p):
            if vaqt <= hozir + OLDINDAN or (majburiy and f.name == Path(majburiy).name):
                print(f"KUT  {f.name} (tasdiq kutilmoqda)")
            continue
        if not kanallar_royxati(p):
            if vaqt <= hozir + OLDINDAN:
                print(f"PAUZA {f.name} (faqat pauzadagi kanalga edi, yuborilmaydi)")
            continue
        if (majburiy and f.name == Path(majburiy).name) or (not majburiy and vaqt <= hozir + OLDINDAN):
            postlar.append((vaqt, f, p))
    postlar.sort(key=lambda x: x[0])
    print(f"Yuboriladigan postlar: {len(postlar)}")
    xatolar = 0
    YUBORILGAN.mkdir(exist_ok=True)
    for vaqt, f, p in postlar:
        tugadi = p.setdefault("_tugadi", [])
        holatlar = p.setdefault("_holat", {})
        hammasi = True
        for chat in kanallar_royxati(p):
            if chat in tugadi:
                continue
            try:
                if forward_qilinadimi(p, chat):
                    forward(p, chat, holatlar, tugadi)
                else:
                    yubor(p, chat, holatlar.setdefault(chat, {}))
                tugadi.append(chat)
                print(f"OK   {f.name} -> {chat}")
            except Exception as e:  # bitta kanal yoki post xatosi qolganlarini to'xtatmasin
                hammasi = False
                xatolar += 1
                print(f"XATO {f.name} -> {chat}: {e}")
            time.sleep(2)
        if hammasi:
            shutil.move(str(f), YUBORILGAN / f.name)
            (YUBORILGAN / f.name).write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
            if p.get("tur") in ("hujjat", "rasm", "video") and (ROOT / p["fayl"]).exists():
                (YUBORILGAN / "fayllar").mkdir(exist_ok=True)
                shutil.move(str(ROOT / p["fayl"]), YUBORILGAN / "fayllar" / Path(p["fayl"]).name)
        else:
            f.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
    if xatolar:
        sys.exit(1)

if __name__ == "__main__":
    main()
