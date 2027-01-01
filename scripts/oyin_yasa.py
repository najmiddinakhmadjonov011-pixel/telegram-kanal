#!/usr/bin/env python3
"""O'yinlar sahifasini yig'adi: oyinlar/manba.html + savollar.json + shriftlar -> oyinlar/index.html (bitta fayl).
Millioner va boss jangi savollari kitob/testlar-2-qism.json dan (har darajadan 150 ta, qisqa va rasmsizlari).
  python3 scripts/oyin_tekshir.py && python3 scripts/oyin_yasa.py"""
import base64
import json
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "oyinlar"


def toza(t):
    return re.sub(r"<[^>]+>", "", t or "").strip()


def bank():
    d = json.loads((ROOT / "kitob" / "testlar-2-qism.json").read_text(encoding="utf-8"))
    r = {1: [], 2: [], 3: []}
    for n, m in sorted(d["mavzular"].items(), key=lambda x: int(x[0])):
        for q in m["savollar"]:
            v = [toza(x) for x in q.get("variantlar", {}).values()]
            s = toza(q["savol"])
            if q.get("rasm") or q.get("qosh") or q.get("javob") not in tuple("ABCD") or len(v) != 4 or len(set(v)) != 4:
                continue
            if not 15 <= len(s) <= 150 or max(map(len, v)) > 42 or not all(v) or "\n" in s:
                continue
            if re.search(r"rasm|jadval|quyida|sxema|grafik|to.g.ri keltirilgan javob", s, re.I) or re.search(r"[A-D]\)", " ".join(v)):
                continue
            # manbada daraja belgilari (10²⁴, ²³⁸U, Cl⁻, sp³) oddiy raqamga aylanib qolgan: bunday savollar olinmaydi
            if re.search(r"10\d\d|10[−–-]\d|(?<![\d,·])\d{2,3}[A-Z][a-z]?\b|[A-Za-z0-9)][−⁻]( |$|,|\?)|[A-Z][a-z]?\d*\+( |$|,|\))|\d{3,}[A-Z][a-z]?\b|[αβγ][\d−+]|\]0|H\+|sp\d?|\d[spdf]\d|ion", s + " " + " | ".join(v)):
                continue
            r[min(3, max(1, int(q.get("daraja", 2))))].append([s, v, "ABCD".index(q["javob"])])
    random.seed(118)
    return {k: random.sample(x, min(150, len(x))) for k, x in r.items()}


shrift = "".join(
    "@font-face{font-family:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"
    % (nom, og, base64.b64encode((P / "shrift" / f).read_bytes()).decode())
    for nom, og, f in (("Rubik", "300 900", "rubik.woff2"), ("Inter", "100 900", "inter.woff2")))
h = (P / "manba.html").read_text(encoding="utf-8")
js = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
b = bank()
for joy, x in (("/*SHRIFT*/", shrift), ("/*MALUMOT*/null", js(json.loads((P / "savollar.json").read_text(encoding="utf-8")))), ("/*BANK*/null", js(b))):
    assert h.count(joy) == 1, joy
    h = h.replace(joy, x)
(P / "index.html").write_text(h, encoding="utf-8")
print(f"index.html: {len(h.encode()) // 1024} KB, bank: { {k: len(x) for k, x in b.items()} }")
