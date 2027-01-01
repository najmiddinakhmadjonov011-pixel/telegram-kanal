#!/usr/bin/env python3
"""navbat/ dagi postlarni Telegram cheklovlariga tekshiradi. Xato bo'lsa 1 bilan chiqadi."""
import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
xatolar = []
vaqtlar = {}
# Telegram HTML: faqat shu teglar; matndagi oddiy "<" belgisi &lt; bo'lishi kerak (aks holda bot xabarni rad etadi)
TEGLAR = {"b", "strong", "i", "em", "u", "ins", "s", "strike", "del", "a", "code", "pre", "tg-spoiler", "span",
          "blockquote", "tg-emoji"}
fayllar = {}   # rasm/PDF -> postlar (bitta rasm ikki marta chiqmasin)
savollar = {}  # savol matni -> postlar (navbat/ + yuborilgan/; savol takrorlanmasin)


def _savol_qismlari(matn):
    """Savolga o'xshash abzaslar ("?" yoki "A)" variantli), normallashtirilgan."""
    for q in re.split(r"\n\s*\n", matn or ""):
        toza = re.sub(r"<[^>]+>", "", q)
        if ("?" in toza or re.search(r"\bA\)", toza)) and len(toza) > 80:
            yield re.sub(r"\W+", "", toza.lower())[:160]


for f in sorted((ROOT / "yuborilgan").glob("*.json")):
    try:
        for k in _savol_qismlari(json.loads(f.read_text(encoding="utf-8")).get("matn")):
            savollar.setdefault(k, []).append("yuborilgan/" + f.name)
    except Exception:
        pass
for f in sorted((ROOT / "navbat").glob("*.json")):
    try:
        p = json.loads(f.read_text(encoding="utf-8"))
        v = dt.datetime.fromisoformat(p["vaqt"])
        if v.tzinfo is None:
            xatolar.append(f"{f.name}: vaqtda vaqt zonasi yo'q")
        vaqtlar.setdefault(p["vaqt"], []).append(f.name)
        for k in ("matn", "oldin_matn"):
            for m in re.finditer(r"<(/?)([^\s>/]*)", p.get(k) or ""):
                if m.group(2).lower() not in TEGLAR:
                    xatolar.append(f"{f.name}: {k} da Telegram tushunmaydigan '<{m.group(2)}' — oddiy belgi bo'lsa &lt; yoz")
        if p.get("fayl") and p["tur"] in ("rasm", "hujjat", "video"):
            fayllar.setdefault(p["fayl"], []).append(f.name)
        for k in _savol_qismlari(p.get("matn")):
            savollar.setdefault(k, []).append(f.name)
        t = p["tur"]
        if t in ("matn", "tahrir"):
            if not 1 <= len(p["matn"]) <= 4096:
                xatolar.append(f"{f.name}: matn uzunligi {len(p['matn'])} (max 4096)")
        elif t == "quiz":
            if len(p["savol"]) > 300:
                xatolar.append(f"{f.name}: savol {len(p['savol'])} belgi (max 300)")
            if not 2 <= len(p["variantlar"]) <= 10:
                xatolar.append(f"{f.name}: variantlar soni 2-10 bo'lishi kerak")
            for o in p["variantlar"]:
                if not 1 <= len(o) <= 100:
                    xatolar.append(f"{f.name}: variant '{o[:30]}' {len(o)} belgi (max 100)")
            if not 0 <= p["togri"] < len(p["variantlar"]):
                xatolar.append(f"{f.name}: togri indeks noto'g'ri")
            if len(p.get("izoh", "")) > 200:
                xatolar.append(f"{f.name}: izoh {len(p['izoh'])} belgi (max 200)")
        elif t == "sorovnoma":
            if len(p["savol"]) > 300:
                xatolar.append(f"{f.name}: savol {len(p['savol'])} belgi (max 300)")
            if not 2 <= len(p["variantlar"]) <= 10 or any(not 1 <= len(o) <= 100 for o in p["variantlar"]):
                xatolar.append(f"{f.name}: variantlar noto'g'ri")
        elif t == "quizlar":
            qs = p["savollar"]
            if len(qs) < 5:
                xatolar.append(f"{f.name}: quizlar soni {len(qs)} (kamida 5)")
            for i, q in enumerate(qs, 1):
                to_liq = f"{p.get('daraja', '')} {i}/{len(qs)}. {q['savol']}"
                if len(to_liq) > 300:
                    xatolar.append(f"{f.name} #{i}: savol {len(to_liq)} belgi (max 300)")
                if len(q["variantlar"]) != 4:
                    xatolar.append(f"{f.name} #{i}: 4 ta variant bo'lishi kerak")
                for o in q["variantlar"]:
                    if not 1 <= len(o) <= 100:
                        xatolar.append(f"{f.name} #{i}: variant '{o[:30]}' {len(o)} belgi")
                if len(set(q["variantlar"])) != len(q["variantlar"]):
                    xatolar.append(f"{f.name} #{i}: takroriy variant")
                if not 0 <= q["togri"] < len(q["variantlar"]):
                    xatolar.append(f"{f.name} #{i}: togri indeks noto'g'ri")
                if len(q.get("izoh", "")) > 200:
                    xatolar.append(f"{f.name} #{i}: izoh {len(q['izoh'])} belgi (max 200)")
        elif t == "video":
            if not (ROOT / p["fayl"]).exists() and not p.get("fayl_url"):
                xatolar.append(f"{f.name}: fayl topilmadi {p['fayl']}")
            if len(re.sub(r"<[^>]+>", "", p.get("matn", ""))) > 1024:
                xatolar.append(f"{f.name}: video izohi 1024 belgidan uzun")
        elif t in ("hujjat", "rasm"):
            if not (ROOT / p["fayl"]).exists():
                xatolar.append(f"{f.name}: fayl topilmadi {p['fayl']}")
            if len(p.get("matn", "")) > 1024:
                xatolar.append(f"{f.name}: hujjat izohi {len(p['matn'])} belgi (max 1024)")
        else:
            xatolar.append(f"{f.name}: noma'lum tur {t}")
    except Exception as e:
        xatolar.append(f"{f.name}: {e}")

for fayl, kim in fayllar.items():
    if len(kim) > 1:
        xatolar.append(f"bitta fayl bir necha postda (takror): {fayl} — {', '.join(kim)}")
for k, kim in savollar.items():
    if len(set(kim)) > 1 and any(not x.startswith("yuborilgan/") for x in kim):
        xatolar.append(f"takroriy savol: {', '.join(sorted(set(kim)))} — «{k[:60]}…»")

# Botdagi ochiq savollar: bot faqat javobdagi <b>son</b> ni tekshiradi (bot/build.py, bot/src/index.js)
_ochiq = [(f.name, json.loads(f.read_text(encoding="utf-8"))) for f in sorted((ROOT / "testlar").glob("*.json"))]
_oy = ROOT / "kitob" / "ochiq-yozma.json"
if _oy.exists():
    _oyd = json.loads(_oy.read_text(encoding="utf-8"))
    _ochiq += [(f"{_oy.name} {t.get('id') or t['variant']}", t) for t in _oyd["variantlar"] + _oyd["toplamlar"]]
for nom, t in _ochiq:
    for i, q in enumerate(t.get("ochiq", []), 36):
        kalit = re.findall(r"<b>(.+?)</b>", q["javob"])
        if not kalit or not all(re.match(r"\d", k) for k in kalit):
            xatolar.append(f"{nom} {i}-savol: javobda kalit son <b>...</b> ichida bo'lishi kerak, hozir: {kalit}")

# Kimyo haftalik testi va kitob/ochiq-yozma.json to'plamlari botda 43 savollik yaxlit test bo'ladi: 1–40, keyin 41–43
for nom, t in _ochiq:
    if t.get("ochiq") and t.get("yozma"):
        bir = 35 if "variant" in t else len(t.get("yopiq", [])) + len(t.get("moslashtirish", []))
        if (bir, len(t["ochiq"]), len(t["yozma"])) != (35, 5, 3):
            xatolar.append(f"{nom}: 35 + 5 ochiq + 3 yozma bo'lishi kerak, hozir {bir} + {len(t['ochiq'])} + {len(t['yozma'])}")

# Guruh testlari (botdagi havola orqali): variantlar, kalit va izoh to'liqligi
for f in sorted((ROOT / "testlar" / "guruh").glob("*.json")):
    for i, q in enumerate(json.loads(f.read_text(encoding="utf-8"))["savollar"], 1):
        v = q["variantlar"]
        if len(v) != 4 or len(set(v)) != 4 or not 0 <= q["togri"] < 4 or not q.get("izoh"):
            xatolar.append(f"guruh/{f.name} {i}-savol: 4 xil variant, to'g'ri indeks va izoh bo'lishi kerak")

# Bot tugmasi: matni va havolasi birga bo'lsin, botga havoladagi joy bot tushunadigan bo'lsin (HAVOLA, bot/src/index.js)
for f in sorted((ROOT / "navbat").glob("*.json")):
    p = json.loads(f.read_text(encoding="utf-8"))
    if bool(p.get("tugma_matn")) != bool(p.get("tugma_url")):
        xatolar.append(f"{f.name}: tugma_matn va tugma_url birga bo'lishi kerak")
    u = p.get("tugma_url", "")
    if "yosh_kimyogar_bot" in u:
        j = re.fullmatch(r"https://t\.me/yosh_kimyogar_bot\?start=(?:k-(?:kun|oyin|hafta|imtihon|menyu|m(\d{1,2}))|gr-[\w-]+)", u)
        if not j or (j[1] and not 1 <= int(j[1]) <= 58):
            xatolar.append(f"{f.name}: bot havolasi noto'g'ri: {u}")

# Mavzu testidagi qoidalar: har bir mavzuning umumiy qoidasi bor, uzunligi 200 belgigacha
_q = dict(x.split("|", 1) for x in (ROOT / "kitob" / "qoidalar.txt").read_text(encoding="utf-8").splitlines()
          if "|" in x and not x.startswith("#"))
for n in range(1, 59):
    if f"{n}.*" not in _q:
        xatolar.append(f"qoidalar.txt: {n}-mavzuning umumiy qoidasi ({n}.*) yo'q")
for k, v in _q.items():
    if not v.strip() or len(v) > 200:
        xatolar.append(f"qoidalar.txt {k}: qoida {len(v)} belgi (1–200 bo'lishi kerak)")

print(f"Tekshirildi: {sum(len(x) for x in vaqtlar.values())} ta post")
for x in xatolar:
    print("XATO", x)
sys.exit(1 if xatolar else 0)
