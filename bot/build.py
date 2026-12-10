#!/usr/bin/env python3
"""Bot uchun ma'lumotlarni yig'adi: bot/src/data.json

- haftalik testlar: testlar/*.json (fayl nomidagi sana, 20:00 dan ochiladi)
- savollar banki: kanalga allaqachon chiqqan quiz/quizlar postlari (yuborilgan/)
- materiallar: kanalga chiqqan PDF hujjatlar (yuborilgan/fayllar, GitHub raw havolasi orqali)

Deploy oldidan avtomatik ishga tushadi: python3 bot/build.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO_RAW = "https://raw.githubusercontent.com/najmiddinakhmadjonov011-pixel/telegram-kanal/main/"


def toza(t):
    return re.sub(r"<[^>]+>", "", t or "").strip()


def savol(q):
    v = [str(x) for x in q["variantlar"]]
    if not (2 <= len(v) <= 6) or not (0 <= int(q["togri"]) < len(v)):
        return None
    return {"s": toza(q["savol"]), "v": v, "t": int(q["togri"]), "i": toza(q.get("izoh", ""))}


def main():
    testlar = []
    for f in sorted((ROOT / "testlar").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        m = re.search(r"(\d{4}-\d{2}-\d{2})", f.stem)
        if not m or not d.get("yopiq"):
            continue
        fan = "🧬 Biologiya" if d.get("format_nomi") == "biologiya" else "🧪 Kimyo"
        savollar = [s for s in (savol(q) for q in d["yopiq"]) if s]
        testlar.append({
            "id": f.stem,
            "nomi": f"{fan} · Haftalik test №{d.get('raqam', '')}",
            "mavzu": toza(d.get("mavzu", "")),
            "ochilish": f"{m.group(1)}T20:00:00+05:00",
            "savollar": savollar,
        })

    bank = []
    korilgan = set()
    for f in sorted((ROOT / "yuborilgan").glob("*.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        qs = p.get("savollar", []) if p.get("tur") == "quizlar" else ([p] if p.get("tur") == "quiz" else [])
        for q in qs:
            s = savol(q)
            if s and s["s"] not in korilgan:
                korilgan.add(s["s"])
                bank.append(s)

    materiallar = []
    for f in sorted((ROOT / "yuborilgan").glob("*.json")):
        p = json.loads(f.read_text(encoding="utf-8"))
        if p.get("tur") != "hujjat":
            continue
        nom = Path(p["fayl"]).name
        if not (ROOT / "yuborilgan" / "fayllar" / nom).exists():
            continue
        sarlavha = toza(p.get("matn", "")).split("\n")[0][:60] or nom
        materiallar.append({"nomi": sarlavha, "url": REPO_RAW + "yuborilgan/fayllar/" + nom,
                            "sana": p["vaqt"][:10]})

    out = {"testlar": testlar, "bank": bank, "materiallar": materiallar}
    (ROOT / "bot" / "src" / "data.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    print(f"testlar: {len(testlar)}, bank: {len(bank)} savol, materiallar: {len(materiallar)}")


if __name__ == "__main__":
    main()
