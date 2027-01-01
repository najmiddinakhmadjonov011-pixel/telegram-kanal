"""Botga yuborilgan, lekin hali yuklab olinmagan fayllarni kanal/yuklangan/ ga yuklab oladi.
Xabarni admin chatiga jim forward qiladi, file_id ni oladi, nusxani o'chiradi."""
import json, os, re, sys, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
T = os.environ["TELEGRAM_TOKEN"].strip()

def api(m, d):
    r = urllib.request.Request(f"https://api.telegram.org/bot{T}/{m}", json.dumps(d).encode(), {"Content-Type": "application/json"})
    try:
        return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e:
        return json.load(e)

fp = ROOT / "kanal" / "botga-yuklangan.json"
r = json.loads(fp.read_text(encoding="utf-8"))
d = ROOT / "kanal" / "yuklangan"; d.mkdir(parents=True, exist_ok=True)
n = 0
for x in r:
    if x["tur"] != "fayl" or x.get("fayl"):
        continue
    f = api("forwardMessage", {"chat_id": x["chat"], "from_chat_id": x["chat"], "message_id": x["id"], "disable_notification": True})
    if not f.get("ok"):
        print("forward", x["id"], f.get("description")); continue
    api("deleteMessage", {"chat_id": x["chat"], "message_id": f["result"]["message_id"]})
    doc = f["result"].get("document")
    if not doc:
        print("hujjat yo'q", x["id"]); continue
    nom = re.sub(r"[^\w.\-]+", "_", doc.get("file_name", f"fayl-{x['id']}"))[-80:]
    x["file_id"], x["fayl_nomi"] = doc["file_id"], nom
    g = api("getFile", {"file_id": doc["file_id"]})
    if not g.get("ok"):
        print("getFile", x["id"], nom, doc.get("file_size"), g.get("description")); continue
    yol = d / f"{x['id']}-{nom}"
    yol.write_bytes(urllib.request.urlopen(f"https://api.telegram.org/file/bot{T}/{g['result']['file_path']}", timeout=120).read())
    x["fayl"] = str(yol.relative_to(ROOT)); n += 1
    print("OK", x["id"], nom, doc.get("file_size"))
fp.write_text(json.dumps(r, ensure_ascii=False, indent=2), encoding="utf-8")
print("Yuklandi:", n)
