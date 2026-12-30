#!/usr/bin/env python3
"""O'yinlar bazasini (oyinlar/savollar.json) tekshiradi: tenglamalar balansi, koeffitsiyentlar eng kichikligi,
oksidlanish darajalari, takror va noto'g'ri tuzilgan savollar.   python3 scripts/oyin_tekshir.py
Ixtiyoriy: `pip install periodictable` bo'lsa, 118 elementning belgisi va massasi ham solishtiriladi."""
import json
import re
from collections import Counter
from functools import reduce
from math import gcd
from pathlib import Path

D = json.loads((Path(__file__).resolve().parent.parent / "oyinlar" / "savollar.json").read_text(encoding="utf-8"))
BELGI = {e[0]: e[2] for e in D["el"]}
xato = []


def atomlar(f):
    """Ca3(PO4)2, Na2[Zn(OH)4], CuSO4·5H2O -> Counter"""
    jami = Counter()
    for qism in f.replace("[", "(").replace("]", ")").split("·"):
        m = re.match(r"(\d*)(.*)", qism)
        kop, t, stek = int(m[1] or 1), m[2], [Counter()]
        for b, n, och, yop, k in re.findall(r"([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)", t):
            if b:
                if b not in BELGI:
                    raise ValueError(f"{f}: {b} degan element yo'q")
                stek[-1][b] += int(n or 1)
            elif och:
                stek.append(Counter())
            else:
                ich = stek.pop()
                for x, y in ich.items():
                    stek[-1][x] += y * int(k or 1)
        for x, y in stek[0].items():
            jami[x] += y * kop
    return jami


def tomon(t):
    r = []
    for x in t.split(" + "):
        m = re.match(r"(\d*)(\S+)$", x.strip())
        r.append((int(m[1] or 1), m[2]))
    return r


def tenglama(t):
    ch, o = (tomon(x) for x in t.split(" = "))
    j = [Counter(), Counter()]
    for i, tm in enumerate((ch, o)):
        for k, f in tm:
            for a, n in atomlar(f).items():
                j[i][a] += k * n
    if j[0] != j[1]:
        xato.append(f"balans yo'q: {t}  {dict(j[0])} / {dict(j[1])}")
    if reduce(gcd, [k for k, _ in ch + o]) != 1:
        xato.append(f"koeffitsiyent qisqaradi: {t}")
    return ch, o


def variant(joy, t, w):
    if t in w or len(set(w)) != len(w):
        xato.append(f"{joy}: variant takror yoki to'g'ri javob xatolar ichida: {t} {w}")


for t, _, w in D["r"]:
    _, o = tenglama(t)
    togri = {f for _, f in o}
    if len(w) != 3 or any(set(x.split(" + ")) == togri for x in w):
        xato.append(f"reaksiya variantlari: {t}")
    for x in w:
        for f in x.split(" + "):
            atomlar(f)
for t in D["tz"]:
    ch, o = tenglama(t)
    if len(ch + o) > 5 or max(k for k, _ in ch + o) > 9:
        xato.append(f"tarozi uchun katta: {t}")
for t in D["boHa"]:
    tenglama(t)
for q in D["ry"] + D["boYoq"]:
    for t in re.findall(r"[^:.]*? = [^:.]*", q[-1]):
        t = t.translate(str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")).strip()
        if "ₙ" not in t and not re.search("[a-z]{3}", t):
            tenglama(t)
for q in D["em"]:
    if " = " in q[3] and not re.search("[a-z]{3}", q[3]):
        tenglama(q[3].translate(str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")))
for q in D["rg"]:
    variant("rang", q[1], q[2])
for nom, bosh, qadam in D["zn"]:
    for r, p, w in qadam:
        atomlar(p)
        variant(nom, r, w)
for q in D["mk"]:
    variant("men kimman", q[0], q[2])
for q in D["dt"]:
    variant("detektiv", q[2], q[3])
    [atomlar(f) for f in [q[2]] + q[3]]
guruh = Counter(x[2] for x in D["fm"])
for f, nom, g in D["fm"]:
    atomlar(f)
    if guruh[g] < 4:
        xato.append(f"formula guruhi kichik: {g}")
for k, i in (("fm", 0), ("fm", 1), ("xn", 0), ("xn", 1), ("sz", 0), ("ry", 0), ("em", 0), ("em", 1)):
    for x, n in Counter(q[i] for q in D[k]).items():
        if n > 1:
            xato.append(f"{k}: takror {x}")
for x in D["xn"]:
    atomlar(x[1])
# oksidlanish darajasi: qolgan elementlar odatdagi darajada deb, yig'indi 0 bo'lishi kerak
ODAT = {"H": 1, "O": -2, "Na": 1, "K": 1, "Ca": 2, "F": -1, "Cl": -1, "Al": 3}
for f, e, d in D["od"]:
    a = atomlar(f)
    if sum(n * (d if x == e else (-1 if (x, f) == ("O", "Na2O2") else ODAT[x])) for x, n in a.items()):
        xato.append(f"oksidlanish darajasi: {f} {e} {d}")
for oila, s in D["or"].items():
    if sum(len(x) >= 3 for x in s.values()) < 1 or len({y for x in s.values() for y in x}) != sum(map(len, s.values())):
        xato.append(f"ortiqcha: {oila}")
if len(D["el"]) != 118 or len(BELGI) != 118 or len({e[1] for e in D["el"]}) != 118:
    xato.append("elementlar 118 ta emas yoki takror bor")
for b, m in D["ish"].items():
    if b not in BELGI or len(m) != 3:
        xato.append(f"ishora: {b}")
try:
    import periodictable as pt
    for z, (b, _, m) in enumerate(D["el"], 1):
        e = pt.elements[z]
        if e.symbol != b or abs(e.mass - m) > (0.6 if z < 93 else 5 if z < 104 else 12):
            xato.append(f"element {z} {b} {m} (ma'lumotnoma: {e.symbol} {e.mass})")
    print("elementlar ma'lumotnoma bilan solishtirildi")
except ImportError:
    pass

print({k: len(v) for k, v in D.items()})
print("\n".join(xato) or "✅ Hammasi to'g'ri")
raise SystemExit(bool(xato))
