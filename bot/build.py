#!/usr/bin/env python3
"""Bot uchun ma'lumotlarni yig'adi: bot/src/data.json

- haftalik testlar: testlar/*.json (fayl nomidagi sana, 20:00 dan ochiladi)
- savollar banki: kanalga allaqachon chiqqan quiz/quizlar postlari (yuborilgan/)
- materiallar: kanalga chiqqan PDF hujjatlar (yuborilgan/fayllar, GitHub raw havolasi orqali)
- sertifikatlar: o'quvchilar sertifikat natijalari, yillar bo'yicha (bot/sertifikatlar.json)
- adaptiv: adaptiv test savollari banki — kitob/testlar-2-qism.json (58 mavzu, bo'lim va daraja bilan)
- milliy: Milliy sertifikat imtihonlarida tushgan kimyo savollari (2023–2026), variantlar bo'yicha —
  kitob/milliy-sertifikat-kimyo.json. Yopiq testlar: matnlilari matn bo'lib, rasmli/jadvalli/moslashtirish
  savollari kitob/milliy-pdf/ dagi PDF bo'lib (protect_content — ulashib, saqlab bo'lmaydi). Ochiq savollar kirmaydi.
  Har savolda "javob" (kalit) va "yechim" (to'liq yechim matni) bor — botda alohida tugma bilan chiqadi.
  Kalit yo'q: savolga "javob" ("A".."D") qo'shilsa, bot o'sha savolni tekshiradi va ball hisoblaydi.
- ochiq: ochiq (36–40) va yozma (41–43) savollar — testlar/*.json va kitob/ochiq-yozma.json.
  Ochiq savol javobidagi <b>...</b> ichidagi sonlar kalit bo'ladi, bot o'quvchi yozgan sonni shu bilan solishtiradi.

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


def ochiq_toplam(d, tid, nomi, ochilish):
    """Ochiq va yozma savollar: o — bot sonni tekshiradi, y — yechim va baholash ko'rsatiladi."""
    qs = []
    n = 36
    for q in d.get("ochiq", []):
        qs.append({"tur": "o", "teg": f"{n}-savol · ochiq savol", "s": toza(q["savol"]),
                   "k": [toza(x) for x in re.findall(r"<b>(.+?)</b>", q["javob"])], "y": toza(q["javob"])})
        n += 1
    n = 41
    for q in d.get("yozma", []):
        qs.append({"tur": "y", "teg": f"{n}-savol · yozma ish · {q.get('ball', 25)} ball", "s": toza(q["savol"]),
                   "y": toza(q["yechim"]), "b": toza(q.get("baholash", ""))})
        n += 1
    for q in qs:
        if len(q["s"]) > 3500 or len(q["y"]) + len(q.get("b", "")) > 3500:
            raise SystemExit(f"{tid}, {q['teg']}: matn Telegram xabariga sig'maydi (max 3500)")
    return {"id": tid, "nomi": nomi, "mavzu": toza(d.get("mavzu", "")), "manba": toza(d.get("manba", "")),
            "ochilish": ochilish, "savollar": qs}


def main():
    testlar = []
    ochiq = []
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
        if d.get("ochiq") or d.get("yozma"):
            ochiq.append(ochiq_toplam(d, f.stem, testlar[-1]["nomi"], testlar[-1]["ochilish"]))
    of = ROOT / "kitob" / "ochiq-yozma.json"
    if of.exists():
        for d in json.loads(of.read_text(encoding="utf-8"))["toplamlar"]:
            ochiq.append(ochiq_toplam(d, d["id"], d["nomi"], d["ochilish"]))
    ochiq.sort(key=lambda t: t["ochilish"])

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

    sertifikatlar = []
    sf = ROOT / "bot" / "sertifikatlar.json"
    if sf.exists():
        sd = json.loads(sf.read_text(encoding="utf-8"))
        for y in sorted(sd["yillar"], key=lambda y: -int(y["yil"])):
            bolimlar = []
            for b in y["bolimlar"]:
                ids = []
                for qism in str(b["ids"]).split(","):
                    qism = qism.strip()
                    if not qism:
                        continue
                    a, _, c = qism.partition("-")
                    ids.extend(range(int(a), int(c or a) + 1))
                if b.get("manba_chat"):  # shaxsiy chatdagi xabarlar botda ko'rsatilmaydi
                    continue
                bolimlar.append({"nomi": b["nomi"][:60], "ids": sorted(set(ids)),
                                 "kanal": b.get("kanal", sd["kanal"])})
            sertifikatlar.append({"yil": int(y["yil"]), "bolimlar": bolimlar})

    # Adaptiv test: mavzu -> bo'limlar (kichik mavzular) -> savollar [matn, variantlar, to'g'ri, bo'lim, daraja]
    adaptiv = []
    kf = ROOT / "kitob" / "testlar-2-qism.json"
    if kf.exists():
        kd = json.loads(kf.read_text(encoding="utf-8"))
        for n, m in sorted(kd["mavzular"].items(), key=lambda x: int(x[0])):
            bolimlar, qs = [], []
            for q in m["savollar"]:
                if q.get("rasm") or q.get("javob") not in "ABCD" or len(q.get("variantlar", {})) != 4:
                    continue
                matn = "\n".join([toza(q["savol"])] + [toza(x) for x in q.get("qosh", []) if toza(x)])
                v = [toza(q["variantlar"][h]) for h in "ABCD"]
                if len(matn) > 1500 or not all(v):
                    continue
                b = toza(q.get("bolim", "")) or "Umumiy"
                if b not in bolimlar:
                    bolimlar.append(b)
                d = int(q.get("daraja", 2))
                qs.append([matn, v, "ABCD".index(q["javob"]), bolimlar.index(b), min(3, max(1, d))])
            if qs:
                adaptiv.append({"n": int(n), "nom": toza(m["nom"]), "bolimlar": bolimlar, "q": qs})

    milliy = []
    mf = ROOT / "kitob" / "milliy-sertifikat-kimyo.json"
    if mf.exists():
        md = json.loads(mf.read_text(encoding="utf-8"))
        for i, v in enumerate(md["variantlar"]):
            qs = []
            for q in v["savollar"]:
                teg = f"{q['n']}-savol" + (f" · {q['ball']} ball" if q.get("ball") else "")
                j = q.get("javob")
                t = "ABCDEF".index(j) if j in tuple("ABCDEF") else -1
                if q.get("pdf"):  # rasmli/jadvalli savol: PDF (ulashib bo'lmaydigan) qilib yuboriladi
                    qs.append({"pdf": q["pdf"], "s": q.get("s", ""), "v": list("ABCDEF"[:q.get("harf", 4)]), "t": t, "i": "", "teg": teg,
                               "y": q.get("yechim", "")})
                elif 4 <= len(q.get("v", [])) <= 6:
                    qs.append({"s": q["s"], "v": q["v"], "t": t, "i": toza(q.get("izoh", "")), "teg": teg,
                               "y": q.get("yechim", "")})
            if qs:
                milliy.append({"id": f"ms{i}", "nomi": f"🏛 Milliy sertifikat · {v['nomi']}", "qisqa": v["nomi"],
                               "yil": int(v["yil"]), "milliy": True, "savollar": qs})

    out = {"testlar": testlar, "bank": bank, "materiallar": materiallar,
           "sertifikatlar": sertifikatlar, "adaptiv": adaptiv, "milliy": milliy, "ochiq": ochiq}
    (ROOT / "bot" / "src" / "data.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    sn = sum(len(b["ids"]) for y in sertifikatlar for b in y["bolimlar"])
    print(f"testlar: {len(testlar)}, bank: {len(bank)} savol, materiallar: {len(materiallar)}, "
          f"sertifikat natijalari: {sn} post, adaptiv: {len(adaptiv)} mavzu, "
          f"{sum(len(m['q']) for m in adaptiv)} savol, milliy sertifikat: {len(milliy)} variant, "
          f"{sum(len(v['savollar']) for v in milliy)} savol, ochiq va yozma: {len(ochiq)} to'plam, "
          f"{sum(len(t['savollar']) for t in ochiq)} savol")


if __name__ == "__main__":
    main()
