#!/usr/bin/env python3
"""Yangilik / e'lon rasmlari: Instagram story (1080×1920) va Telegram post (1080×1350).

Pastda: Telegram logosi + kanal nomi, Instagram logosi + akkaunt nomi.
Faqat Pillow ishlatiladi (rsvg kerak emas). Emoji rasmga chizilmaydi.

Ishlatish (Python'dan):
    from story import yasa
    yasa("story", "KIMYO YANGILIGI", "Sarlavha", "Matn ...", "Manba: ...", "chiqish.png")
CLI:
    python3 scripts/story.py story|post "BELGI" "Sarlavha" "Matn" "Manba" chiqish.png [kanal]
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONTS = Path(__file__).resolve().parent / "fonts"
INSTAGRAM = "@akhmadjonov_najmiddin"
OLCHAM = {"story": (1080, 1920), "post": (1080, 1350)}
FON_YUQORI, FON_PAST = (12, 36, 74), (24, 92, 153)
URGU = (255, 196, 61)


def shrift(o, qalin=False):
    return ImageFont.truetype(str(FONTS / ("DejaVuSans-Bold.ttf" if qalin else "DejaVuSans.ttf")), o)


def qator_bol(d, matn, f, eni):
    natija = []
    for n, abzas in enumerate(matn.split("\n")):
        if n:
            natija.append(None)  # abzaslar orasidagi bo'shliq
        qator = ""
        for soz in abzas.split():
            sinov = (qator + " " + soz).strip()
            if d.textlength(sinov, font=f) <= eni:
                qator = sinov
            else:
                natija.append(qator)
                qator = soz
        natija.append(qator)
    return natija


def telegram_logo(o):
    s = 4  # silliq chiziq uchun katta chizib kichraytiramiz
    im = Image.new("RGBA", (o * s, o * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([0, 0, o * s - 1, o * s - 1], fill=(42, 171, 238))
    k = o * s / 100
    d.polygon([(22 * k, 49 * k), (76 * k, 28 * k), (68 * k, 74 * k), (50 * k, 62 * k),
               (41 * k, 71 * k), (40 * k, 58 * k)], fill="white")
    d.polygon([(40 * k, 58 * k), (66 * k, 37 * k), (45 * k, 61 * k)], fill=(200, 218, 234))
    return im.resize((o, o), Image.LANCZOS)


def instagram_logo(o):
    s = 4
    n = o * s
    grad = Image.new("RGBA", (n, n))
    gd = ImageDraw.Draw(grad)
    ranglar = [(254, 218, 117), (250, 126, 30), (214, 41, 118), (150, 47, 191), (79, 91, 213)]
    for i in range(2 * n):  # pastki-chapdan yuqori-o'ngga gradient
        t = i / (2 * n) * (len(ranglar) - 1)
        a, b = ranglar[int(t)], ranglar[min(int(t) + 1, len(ranglar) - 1)]
        q = t - int(t)
        r = tuple(int(a[j] + (b[j] - a[j]) * q) for j in range(3))
        gd.line([(i, n), (i - n, 0)], fill=r, width=2)
    mask = Image.new("L", (n, n), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, n - 1, n - 1], radius=int(n * 0.28), fill=255)
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    im.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(im)
    w = int(n * 0.075)
    d.rounded_rectangle([n * .2, n * .2, n * .8, n * .8], radius=int(n * .17), outline="white", width=w)
    d.ellipse([n * .355, n * .355, n * .645, n * .645], outline="white", width=w)
    d.ellipse([n * .66, n * .27, n * .73, n * .34], fill="white")
    return im.resize((o, o), Image.LANCZOS)


def yasa(tur, belgi, sarlavha, matn, manba, chiqish, kanal="@kimyo_noldann", zaxira=0):
    W, H = OLCHAM[tur]
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        q = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(FON_YUQORI[j] + (FON_PAST[j] - FON_YUQORI[j]) * q) for j in range(3)))
    # bezak: atom orbitalari
    for i, (rx, ry) in enumerate([(300, 110), (110, 300), (230, 230)]):
        d.ellipse([W - 200 - rx, 260 - ry, W - 200 + rx, 260 + ry], outline=(26, 58, 104), width=4)

    M = 80
    y = 170 if tur == "story" else 90
    fb = shrift(34, True)
    bw = d.textlength(belgi, font=fb) + 60
    d.rounded_rectangle([M, y, M + bw, y + 66], radius=33, fill=URGU)
    d.text((M + 30, y + 13), belgi, font=fb, fill=FON_YUQORI)
    y += 120

    pastki = 260 if tur == "story" else 200  # footer balandligi
    joy = H - pastki - 60 - zaxira - y
    for so, mo in [(64, 40), (58, 38), (52, 35), (46, 32), (42, 29)]:
        fs, fm, fq = shrift(so, True), shrift(mo), shrift(28)
        sq = qator_bol(d, sarlavha, fs, W - 2 * M)
        mq = qator_bol(d, matn, fm, W - 2 * M)
        balandlik = len(sq) * so * 1.25 + 40 + sum(mo * (0.6 if q is None else 1.45) for q in mq) + (70 if manba else 0)
        if balandlik <= joy:
            break
    if tur == "story":  # matnni bo'sh joy o'rtasiga suramiz
        y += max(0, (joy - balandlik) / 2)
    for q in sq:
        if q is None:
            y += so * 0.3
            continue
        d.text((M, y), q, font=fs, fill="white")
        y += so * 1.25
    y += 15
    d.rectangle([M, y, M + 140, y + 8], fill=URGU)
    y += 40
    for q in mq:
        if q is None:
            y += mo * 0.6
            continue
        d.text((M, y), q, font=fm, fill=(226, 236, 248))
        y += mo * 1.45
    if manba:
        d.text((M, y + 20), manba, font=fq, fill=(160, 190, 220))

    # footer: Telegram + Instagram
    fy = H - pastki
    d.rounded_rectangle([M - 20, fy, W - M + 20, H - 60], radius=36, fill=(255, 255, 255))
    lo = 74 if tur == "story" else 60
    ff = shrift(40 if tur == "story" else 34, True)
    qatorlar = [(telegram_logo(lo), kanal, (34, 140, 200)), (instagram_logo(lo), INSTAGRAM, (193, 53, 132))]
    ichki_h = H - 60 - fy
    qadam = ichki_h / 2
    for i, (logo, nom, rang) in enumerate(qatorlar):
        cy = fy + qadam * i + qadam / 2
        im.paste(logo, (M + 20, int(cy - lo / 2)), logo)
        d.text((M + 40 + lo, cy), nom, font=ff, fill=rang, anchor="lm")
    Path(chiqish).parent.mkdir(parents=True, exist_ok=True)
    im.save(chiqish, optimize=True)
    return chiqish


if __name__ == "__main__":
    a = sys.argv[1:]
    yasa(a[0], a[1], a[2], a[3].replace("\\n", "\n"), a[4], a[5], *(a[6:7] or []))
