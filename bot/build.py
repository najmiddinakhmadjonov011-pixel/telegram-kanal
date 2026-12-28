#!/usr/bin/env python3
"""Bot uchun ma'lumotlarni yig'adi: bot/src/data.json

- haftalik testlar: testlar/*.json (fayl nomidagi sana, 20:00 dan ochiladi)
- savollar banki: kanalga allaqachon chiqqan quiz/quizlar postlari (yuborilgan/)
- materiallar: kanalga chiqqan PDF hujjatlar (yuborilgan/fayllar, GitHub raw havolasi orqali)
- sertifikatlar: o'quvchilar sertifikat natijalari, yillar bo'yicha (bot/sertifikatlar.json)
- adaptiv: adaptiv test savollari banki — kitob/testlar-2-qism.json (58 mavzu, bo'lim va daraja bilan)
- guruh: o'qituvchi guruhga havola qilib tashlaydigan testlar (testlar/guruh/*.json), id: gr-<fayl nomi>,
  havola: https://t.me/<bot>?start=gr-<fayl nomi>. Menyuda ko'rinmaydi, push qilingach darhol ochiq.
- milliy: Milliy sertifikat imtihonlarida tushgan kimyo savollari (2023–2026), variantlar bo'yicha —
  kitob/milliy-sertifikat-kimyo.json. Yopiq testlar: matnlilari matn bo'lib, rasmli/jadvalli/moslashtirish
  savollari kitob/milliy-pdf/ dagi PDF bo'lib (protect_content — ulashib, saqlab bo'lmaydi).
  Har savolda "javob" (kalit) va "yechim" (to'liq yechim matni) bor — test tugagach ochiladi.
- to'liq testlar (imtihon): milliy variantlar, haftalik kimyo testi va kitob/ochiq-yozma.json dagi to'plamlar 43 savoldan:
  1–40 (yopiq, moslashtirish, ochiq), so'ng 41–43 (yozma ish). Bot ularni vaqt bilan beradi (100 + 80 daqiqa).
  Milliy variantlarning 36–43-savollari kitob/ochiq-yozma.json dagi "variantlar" dan (variant nomi bo'yicha) qo'shiladi.
  Ochiq savol javobidagi <b>...</b> ichidagi sonlar kalit bo'ladi, bot o'quvchi yozgan sonni shu bilan solishtiradi.

Deploy oldidan avtomatik ishga tushadi: python3 bot/build.py
"""
import hashlib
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


def tekshir(tid, qs):
    """To'liq test 43 savol bo'lishi, 41–43 yozma bo'lishi va Telegram xabariga sig'ishi shart."""
    if len(qs) != 43 or [q.get("tur") == "y" for q in qs] != [False] * 40 + [True] * 3:
        raise SystemExit(f"{tid}: to'liq test 40 + 3 savol bo'lishi kerak, hozir {len(qs)} ta")
    for q in qs:
        uzun = len(q["s"]) + sum(len(x) + 4 for k in ("v", "chap", "ong") for x in q.get(k, []))
        if uzun > (600 if q.get("pdf") else 3500):
            raise SystemExit(f"{tid}, {q['teg']}: matn Telegram xabariga sig'maydi ({uzun} belgi)")
    return qs


def moslashtirish(q, n):
    ch, o = [toza(x) for x in q["chap"]], [toza(x) for x in q["ong"]]
    kalit = dict(re.findall(r"(\d)\s*[–-]\s*([A-F])", q["javob"]))
    t = ["ABCDEF".index(kalit[str(i + 1)]) for i in range(len(ch))]
    if max(t) >= len(o):
        raise SystemExit(f"{n}-savol: moslashtirish kaliti variantlarga mos emas")
    if len(ch) == 1:  # umumiy shartli 33–35: har topshiriq — A–F tugmali oddiy savol
        return {"teg": f"{n}-savol · 33–35 umumiy shart", "s": f"33–35-savollar uchun umumiy shart:\n{toza(q['savol'])}\n\n{n}. {ch[0]}",
                "v": o, "t": t[0], "i": toza(q.get("izoh", ""))}
    return {"tur": "m", "teg": f"{n}-savol · moslashtirish", "s": toza(q["savol"]), "chap": ch, "ong": o, "t": t,
            "i": toza(q.get("izoh", ""))}


def ochiq_yozma(d):
    """36–43-savollar: o — bot sonni tekshiradi, y — yechim va baholash test tugagach ko'rsatiladi."""
    qs = []
    for n, q in enumerate(d["ochiq"], 36):
        qs.append({"tur": "o", "teg": f"{n}-savol · ochiq savol", "s": toza(q["savol"]),
                   "k": [toza(x) for x in re.findall(r"<b>(.+?)</b>", q["javob"])], "y": toza(q["javob"])})
    for n, q in enumerate(d["yozma"], 41):
        qs.append({"tur": "y", "teg": f"{n}-savol · yozma ish · {q.get('ball', 25)} ball", "s": toza(q["savol"]),
                   "y": toza(q["yechim"]), "b": toza(q.get("baholash", ""))})
    return qs


def main():
    testlar = []
    for f in sorted((ROOT / "testlar").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        m = re.search(r"(\d{4}-\d{2}-\d{2})", f.stem)
        if not m or not d.get("yopiq"):
            continue
        fan = "🧬 Biologiya" if d.get("format_nomi") == "biologiya" else "🧪 Kimyo"
        savollar = [s for s in (savol(q) for q in d["yopiq"]) if s]
        imtihon = bool(d.get("ochiq") and d.get("yozma"))
        if imtihon:
            try:
                toliq = [{**q, "teg": f"{n}-savol"} for n, q in enumerate(savollar, 1)]
                toliq += [moslashtirish(q, n) for n, q in enumerate(d.get("moslashtirish", []), len(toliq) + 1)]
                savollar = tekshir(f.stem, toliq + ochiq_yozma(d))
            except (SystemExit, KeyError, ValueError) as e:  # bitta haftalik test xatosi butun botni to'xtatmasin
                print(f"OGOHLANTIRISH {f.name}: to'liq test bo'lmadi, faqat yopiq savollari chiqadi: {e}")
                imtihon = False
        testlar.append({
            "id": f.stem, "imtihon": imtihon,
            "nomi": f"{fan} · Haftalik test №{d.get('raqam', '')}",
            "mavzu": toza(d.get("mavzu", "")),
            "ochilish": f"{m.group(1)}T20:00:00+05:00",
            "savollar": savollar,
        })

    guruh = []
    for f in sorted((ROOT / "testlar" / "guruh").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        qs = [savol(q) for q in d["savollar"]]
        if not re.fullmatch(r"[A-Za-z0-9_-]{1,40}", f.stem) or not all(qs):
            raise SystemExit(f"guruh testi {f.name}: fayl nomi yoki savol xato")
        for s, q in zip(qs, d["savollar"]):
            if q.get("par"):
                s["i"] += f"\n📖 Darslik: {q['par']}"
        guruh.append({"id": f"gr-{f.stem}", "guruh": True, "nomi": f"👥 {toza(d['nomi'])}",
                      "mavzu": toza(d.get("mavzu", "")), "savollar": qs})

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

    # Javobdan keyin chiqadigan qoidalar: "26.A" -> matn, "26.*" — mavzuning umumiy qoidasi
    qoida = {}
    qf = ROOT / "kitob" / "qoidalar.txt"
    for qator in qf.read_text(encoding="utf-8").splitlines() if qf.exists() else []:
        if "|" in qator and not qator.startswith("#"):
            k, matn = qator.split("|", 1)
            qoida[k.strip()] = matn.strip()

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
                adaptiv.append({"n": int(n), "nom": toza(m["nom"]), "bolimlar": bolimlar, "q": qs,
                                "r": [qoida.get(f"{n}.{b[0]}") or qoida.get(f"{n}.*", "") for b in bolimlar]})

    milliy = []
    mf = ROOT / "kitob" / "milliy-sertifikat-kimyo.json"
    if mf.exists():
        md = json.loads(mf.read_text(encoding="utf-8"))
        oy = json.loads((ROOT / "kitob" / "ochiq-yozma.json").read_text(encoding="utf-8"))
        davom = {x["variant"]: x for x in oy["variantlar"]}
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
            milliy.append({"id": f"ms{i}", "nomi": f"🏛 Milliy sertifikat · {v['nomi']}", "qisqa": v["nomi"],
                           "yil": int(v["yil"]), "milliy": True, "imtihon": True,
                           "izoh": "1–35-savollar shu variantning o‘ziniki. 36–43-savollar Nekov va Jurayevning "
                                    "diagnostik testlaridan qo‘shilgan, ular bu imtihonda tushgan emas.",
                           "savollar": tekshir(v["nomi"], qs + ochiq_yozma(davom[v["nomi"]]))})
        for d in oy["toplamlar"]:
            qs = []
            for n, q in enumerate(d["yopiq"], 1):
                qs.append({"s": toza(q["savol"]), "v": q.get("variantlar") or list("ABCDEF"[:q["harf"]]),
                           "t": "ABCDEF".index(q["javob"]), "i": "", "teg": f"{n}-savol", "y": q["yechim"],
                           **({"pdf": q["pdf"]} if q.get("pdf") else {})})
            milliy.append({"id": d["id"], "nomi": d["nomi"], "qisqa": d["nomi"], "mavzu": toza(d["mavzu"]),
                           "milliy": True, "imtihon": True, "izoh": f"Manba: {d['manba']}",
                           "savollar": tekshir(d["id"], qs + ochiq_yozma(d))})

    # Video yechimlar: bot/yechimlar.json, videolar kitob/yechimlar/<variant>/<savol>.mp4
    yechimlar = {}
    yf = ROOT / "bot" / "yechimlar.json"
    if yf.exists():
        yechimlar = json.loads(yf.read_text(encoding="utf-8"))
        for v in yechimlar["variantlar"]:
            for q in v["savollar"]:
                fp = ROOT / q["fayl"]
                if fp.stat().st_size > 49_000_000:
                    raise SystemExit(f"{q['fayl']}: 50 MB dan katta, bot yubora olmaydi")
                q["h"] = hashlib.sha256(fp.read_bytes()).hexdigest()[:10]

    out = {"testlar": testlar, "guruh": guruh, "bank": bank, "materiallar": materiallar,
           "sertifikatlar": sertifikatlar, "adaptiv": adaptiv, "milliy": milliy, "yechimlar": yechimlar}
    (ROOT / "bot" / "src" / "data.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    sn = sum(len(b["ids"]) for y in sertifikatlar for b in y["bolimlar"])
    print(f"testlar: {len(testlar)}, guruh testlari: {len(guruh)}, bank: {len(bank)} savol, materiallar: {len(materiallar)}, "
          f"sertifikat natijalari: {sn} post, adaptiv: {len(adaptiv)} mavzu, "
          f"{sum(len(m['q']) for m in adaptiv)} savol, to'liq testlar: milliy sertifikat: {len(milliy)} variant, "
          f"{sum(len(v['savollar']) for v in milliy)} savol")


if __name__ == "__main__":
    main()
