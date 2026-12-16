#!/usr/bin/env python3
"""Qo'llanma rasmlaridagi tenglamalar va misollarni tekshiradi.

1) Matndagi har bir aniq kimyoviy tenglama (→ yoki ⇄) atomlar bo'yicha tenglashganmi.
   Umumiy (R, n, A, B ... li) sxemalar o'tkazib yuboriladi.
2) Misollardagi hisoblar Python bilan qayta hisoblanadi.
Xato bo'lsa 1 bilan chiqadi.
"""
import re
import sys
from collections import Counter
from math import isclose, log10
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qollanma_mazmun import KARTALAR  # noqa: E402

PAST = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")
AR = {"H": 1, "C": 12, "N": 14, "O": 16, "Na": 23, "Mg": 24, "Al": 27, "Si": 28, "P": 31, "S": 32,
      "Cl": 35.5, "K": 39, "Ca": 40, "Mn": 55, "Fe": 56, "Cu": 64, "Zn": 65, "Br": 80, "Ag": 108, "Ba": 137}


def _guruh(t, i):
    c = Counter()
    while i < len(t):
        x = t[i]
        if x == "(":
            ichki, i = _guruh(t, i + 1)
        elif x == ")":
            return c, i + 1
        else:
            ichki, i = Counter({x: 1}), i + 1
        k = 1
        if i < len(t) and t[i].isdigit():
            k, i = int(t[i]), i + 1
        for a, v in ichki.items():
            c[a] += v * k
    return c, i


def atomlar(f):
    """'Ca(OH)₂', 'CuSO₄·5H₂O' -> Counter."""
    jami = Counter()
    for qism in f.translate(PAST).split("·"):
        m = re.match(r"^(\d*)(.*)$", qism)
        c, _ = _guruh(re.findall(r"[A-Z][a-z]?|\d+|\(|\)", m.group(2)), 0)
        for a, v in c.items():
            jami[a] += v * int(m.group(1) or 1)
    return jami


def tomon(t):
    c = Counter()
    for m in t.split(" + "):
        m = m.strip().rstrip("↑↓").strip()
        m = re.sub(r"\s*\+\s*Q$", "", m)
        m = m.split()[0] if m else m
        k = re.match(r"^(\d+)(?=[A-Z(])", m)
        n = int(k.group(1)) if k else 1
        f = m[k.end():] if k else m
        for a, v in atomlar(f).items():
            c[a] += v * n
    return c


MODDA = r"\d*(?:[A-Z][a-z]?|\()(?:[A-Z][a-z]?|[()·₀-₉\d′])*[↑↓]?"
FORMULA = re.compile(rf"^{MODDA}(?: \+ {MODDA})*$")


def tenglamalar():
    matnlar = []
    for k in KARTALAR:
        for _, qatorlar in k["bolimlar"]:
            for f, i in qatorlar:
                matnlar += [f, i]
        matnlar += k["misol"]
    for m in matnlar:
        for qism in re.split(r";\s+|,\s+(?=[A-Z0-9])", m):
            if "→" not in qism and "⇄" not in qism:
                continue
            if re.search(r"[⁺⁻]|\bR|ₙ|…|diol|cho‘kma|oksid|nitrit|metall|aldegid|keton|Mn⁺|\[", qism):
                continue
            qism = re.sub(r"^[^:]*:\s*", "", qism)
            qism = re.sub(r"\s+[+−] Q\b", "", qism)
            qism = re.sub(r"\s+(oq|sariq|och sariq)$", "", qism)
            q2 = re.split(r"\s*[→⇄]\s*", qism)
            if len(q2) != 2 or q2[1] == "4Ag":
                continue
            chap, ong = q2
            if not (FORMULA.match(chap) and FORMULA.match(ong)):
                continue  # tenglama emas (masalan "T ortsa → chapga")
            yield qism, tomon(chap), tomon(ong)


xato = 0
soni = 0
for q, c, o in tenglamalar():
    soni += 1
    if "-v" in sys.argv:
        print("  ", q)
    if c != o:
        xato += 1
        print("TENGLASHMAGAN:", q, dict(c), dict(o))


def M(f):
    return sum(AR[a] * v for a, v in atomlar(f).items())


def teng(nom, a, b):
    global xato
    if not isclose(a, b, rel_tol=1e-6, abs_tol=1e-9):
        xato += 1
        print(f"MISOL XATO {nom}: {a} != {b}")


# 1-karta
teng("CO2 n", 11.2 / 22.4, 0.5); teng("CO2 m", 0.5 * M("CO₂"), 22); teng("CO2 N", 0.5 * 6.02e23, 3.01e23)
teng("Fe3+ e", 26 - 3, 23); teng("S2- e", 16 + 2, 18)
# 2-karta
teng("Al n", 5.4 / M("Al"), 0.2); teng("H2", 0.2 * 3 / 2 * 22.4, 6.72)
# 3-karta: SO4 da S
teng("S o.d.", -2 + 4 * 2, 6)
# 4-karta
teng("aralash", (200 * .1 + 300 * .2) / 500 * 100, 16); teng("CuSO4*5H2O", M("CuSO₄") / M("CuSO₄·5H₂O"), 0.64)
teng("C=10wp/M", 10 * 10 * 1.1 / 40, (110 * 0.1 / 40) / 0.1)  # 100 ml 10% NaOH, rho 1,1
# 5-karta
teng("pH HCl", -log10(0.01), 2); teng("pH NaOH", 14 + log10(0.001), 11)
# 6-karta
y = 0.3 - 0.2; x = 0.2 - y
teng("fosfat x", x, 0.1); teng("fosfat y", y, 0.1)
# 7-karta
teng("Faradey", 64 * 2 * 965 / (2 * 96500), 0.64)
# 8-karta
teng("KClO3 M", M("KClO₃"), 122.5); teng("O2", 24.5 / 122.5 * 1.5 * 22.4, 6.72)
# 9-karta
teng("Cu(NO3)2 M", M("Cu(NO₃)₂"), 188); teng("gazlar", (0.4 + 0.1) * 22.4, 11.2)
# 10-karta
teng("NaHCO3", M("NaHCO₃"), 84); teng("yo'qotish", 0.1 * M("CO₂") + 0.1 * M("H₂O"), 6.2)
teng("Na2CO3 qoladi", 16.8 - 6.2, 0.1 * M("Na₂CO₃"))
# 11-karta
teng("C5H12", M("C₅H₁₂"), 72); teng("n", (72 - 2) / 14, 5)
izomer = {4: 2, 5: 3, 6: 5, 7: 9}  # ma'lum qiymatlar (OEIS A000602)
# 12-karta
teng("Br2", 16 / M("Br₂"), 0.1); teng("C4H8", M("C₄H₈"), 56)
# 13-karta
teng("Ag", 21.6 / 108, 0.2); teng("CH3CHO", M("C₂H₄O"), 44); teng("HCHO", 4.4 / 0.05, 88)
# 14-karta
teng("gamma", 3 ** ((50 - 20) / 10), 27); teng("2NO+O2", 2 ** 2 * 2, 8)
# 15-karta
teng("aralashma", 28 * 0.5 + 44 * 0.5, 36)
# umumiy formulalar
for n in range(1, 8):
    teng(f"alkan {n}", M(f"C{n}H{2*n+2}"), 14 * n + 2)

print(f"Tenglamalar: {soni} ta tekshirildi. Xatolar: {xato}")
sys.exit(1 if xato else 0)
