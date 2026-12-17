#!/usr/bin/env python3
"""Mavzular bo'yicha qo'llanma rasmlari (formulalar, qoidalar, misol) — Telegram uchun PNG.

Mazmun: scripts/qollanma_mazmun.py (avval scripts/qollanma_tekshir.py bilan tekshiriladi).
Ishlatish:
    python3 scripts/qollanma_rasm.py [chiqish_papka] [raqamlar...]
    python3 scripts/qollanma_rasm.py navbat/fayllar 1 2 3
    python3 scripts/qollanma_rasm.py --bio navbat/fayllar      # biologiya: bio-qollanma-NN.png
Fayl nomi: qollanma-NN.png (biologiya: bio-qollanma-NN.png). Eni 1080 px, bo'yi mazmunga qarab.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qollanma_mazmun import BIO_KARTALAR, KARTALAR  # noqa: E402
from story import FON_PAST, FON_YUQORI, INSTAGRAM, URGU, instagram_logo, qator_bol, shrift, telegram_logo  # noqa: E402

W = 1080
M = 56
KOK = (24, 92, 153)
TOQ = (12, 36, 74)
KULRANG = (84, 98, 120)
CHIZIQ = (222, 230, 240)
OCH = (244, 248, 253)
MISOL_FON = (255, 246, 222)
MISOL_CHET = (240, 190, 70)


def _chiz(k, n, jami, d=None, im=None, nishon="QO‘LLANMA"):
    """d berilmasa faqat balandlikni hisoblaydi."""
    f_bolim, f_formula, f_izoh = shrift(32, True), shrift(31, True), shrift(26)
    f_misol, f_misol_b = shrift(28), shrift(26, True)
    y = 0
    # --- sarlavha qismi
    if d:
        for yy in range(300):
            q = yy / 300
            d.line([(0, yy), (W, yy)], fill=tuple(int(FON_YUQORI[j] + (FON_PAST[j] - FON_YUQORI[j]) * q) for j in range(3)))
        for rx, ry in [(260, 90), (90, 260), (200, 200)]:
            d.ellipse([W - 150 - rx, 150 - ry, W - 150 + rx, 150 + ry], outline=(30, 66, 116), width=4)
        d.rectangle([0, 300, W, im.height], fill="white")  # bezak sarlavhadan chiqmasin
        belgi = f"{nishon} · {n}/{jami}"
        fb = shrift(28, True)
        bw = d.textlength(belgi, font=fb) + 48
        d.rounded_rectangle([M, 40, M + bw, 92], radius=26, fill=URGU)
        d.text((M + 24, 66), belgi, font=fb, fill=TOQ, anchor="lm")
    dd = d or ImageDraw.Draw(Image.new("RGB", (10, 10)))
    for o in (52, 46, 42):
        fs = shrift(o, True)
        sq = qator_bol(dd, k["nom"], fs, W - 2 * M)
        if len(sq) <= 2:
            break
    y = 118
    for q in sq:
        if d:
            d.text((M, y), q, font=fs, fill="white")
        y += o * 1.22
    if d:
        d.text((M, y + 6), "Masala yechishda kerak bo‘ladigan formulalar va qoidalar", font=shrift(25), fill=(190, 210, 235))
    y += 52
    sarlavha_y = max(y + 24, 300)
    if d:
        d.rectangle([0, 300, W, sarlavha_y], fill=FON_PAST)
    y = sarlavha_y + 28

    # --- bo'limlar
    for bnom, qatorlar in k["bolimlar"]:
        if d:
            d.rounded_rectangle([M, y + 4, M + 10, y + 40], radius=5, fill=URGU)
            d.text((M + 26, y), bnom, font=f_bolim, fill=KOK)
        y += 54
        for i, (formula, izoh) in enumerate(qatorlar):
            fq = qator_bol(dd, formula, f_formula, W - 2 * M - 40)
            iq = qator_bol(dd, izoh, f_izoh, W - 2 * M - 40) if izoh else []
            h = 16 + len(fq) * 40 + len(iq) * 34 + 14
            if d:
                d.rounded_rectangle([M, y, W - M, y + h - 6], radius=14, fill=OCH if i % 2 == 0 else (255, 255, 255),
                                    outline=CHIZIQ, width=2)
                yy = y + 14
                for q in fq:
                    d.text((M + 20, yy), q, font=f_formula, fill=TOQ)
                    yy += 40
                for q in iq:
                    d.text((M + 20, yy), q, font=f_izoh, fill=KULRANG)
                    yy += 34
            y += h
        y += 18

    # --- misol
    mq = []
    for qator in k["misol"]:
        mq += qator_bol(dd, qator, f_misol, W - 2 * M - 48)
    h = 64 + len(mq) * 40 + 16
    if d:
        d.rounded_rectangle([M, y, W - M, y + h], radius=18, fill=MISOL_FON, outline=MISOL_CHET, width=3)
        d.text((M + 24, y + 16), "✎ MISOL", font=f_misol_b, fill=(160, 100, 0))
        yy = y + 60
        for q in mq:
            d.text((M + 24, yy), q, font=f_misol, fill=(60, 45, 20))
            yy += 40
    y += h + 30

    # --- pastki qism: kanallar
    fh = 150
    if d:
        d.rectangle([0, y, W, y + fh], fill=TOQ)
        lo = 52
        ff = shrift(30, True)
        for i, (logo, nom) in enumerate([(telegram_logo(lo), "@kimyo_noldann  ·  @biokimyoatm"),
                                         (instagram_logo(lo), INSTAGRAM)]):
            cy = y + 42 + i * 66
            im.paste(logo, (M, int(cy - lo / 2)), logo)
            d.text((M + lo + 20, cy), nom, font=ff, fill="white", anchor="lm")
        d.text((W - M, y + fh / 2), "saqlab qo‘ying!", font=shrift(26), fill=URGU, anchor="rm")
    return int(y + fh)


def yasa(n, chiqish, kartalar=KARTALAR, nishon="QO‘LLANMA"):
    k = kartalar[n - 1]
    h = _chiz(k, n, len(kartalar), nishon=nishon)
    im = Image.new("RGB", (W, h), "white")
    _chiz(k, n, len(kartalar), ImageDraw.Draw(im), im, nishon)
    Path(chiqish).parent.mkdir(parents=True, exist_ok=True)
    im.save(chiqish)
    return h


if __name__ == "__main__":
    arg = sys.argv[1:]
    bio = "--bio" in arg
    arg = [a for a in arg if a != "--bio"]
    kartalar, nishon, old = (BIO_KARTALAR, "BIOLOGIYA QO‘LLANMA", "bio-") if bio else (KARTALAR, "QO‘LLANMA", "")
    papka = Path(arg[0] if arg else "navbat/fayllar")
    raqamlar = [int(x) for x in arg[1:]] or range(1, len(kartalar) + 1)
    for n in raqamlar:
        nom = f"{old}qollanma-{n:02d}.png"
        h = yasa(n, papka / nom, kartalar, nishon)
        print(f"{nom}  1080×{h}")
