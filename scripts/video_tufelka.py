#!/usr/bin/env python3
"""Tufelka (Paramecium caudatum) — vertikal reel animatsiyasi, 720x1280, 30 fps.

Ishlatish: python3 tufelka.py CHIQISH.mp4 [--kadr SONIYA KADR.png]
PIL bilan 2x katta chiziladi va kichraytiriladi (silliq chiziqlar uchun).
"""
import math
import random
import subprocess
import sys
from multiprocessing import Pool

from PIL import Image, ImageDraw, ImageFont

W, H, FPS, SS = 720, 1280, 30, 2
BG = (11, 16, 39)
SARIQ = (255, 204, 85)
OQ = (235, 240, 250)
KUL = (140, 150, 175)
YASHIL = (120, 220, 170)
QIZIL = (255, 105, 105)
KOK = (95, 170, 255)
TOQ_SARIQ = (255, 160, 70)
BINAFSHA = (190, 140, 255)
KANAL = "@biokimyoatm"

FONT_DIR = "/usr/share/fonts/truetype/dejavu/"
_fc = {}


def font(size, bold=False):
    k = (size, bold)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(FONT_DIR + ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), int(size * SS))
    return _fc[k]


def mix(c1, c2, a):
    a = max(0.0, min(1.0, a))
    return tuple(int(c1[i] + (c2[i] - c1[i]) * a) for i in range(3))


def fade(c, a, bg=BG):
    return mix(bg, c, a)


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def ramp(t, t0, dur=0.5):
    return ease((t - t0) / dur)


# ---------------------------------------------------------------- matn
def matn(d, x, y, s, size, rang, bold=False, anchor="mm"):
    d.text((x * SS, y * SS), s, font=font(size, bold), fill=rang, anchor=anchor)


def matn_qatorlar(d, x, y, qatorlar, size, rang, bold=False, oraliq=1.35, anchor="mm"):
    for i, q in enumerate(qatorlar):
        matn(d, x, y + i * size * oraliq, q, size, rang, bold, anchor)


def tagchiziq(d, x, y, w, rang):
    d.line([((x - w / 2) * SS, y * SS), ((x + w / 2) * SS, y * SS)], fill=rang, width=3 * SS)


def sarlavha(d, t, t0, kichik, katta, rang, y=70):
    a = ramp(t, t0, 0.4)
    if kichik:
        matn(d, W / 2, y - 30, kichik, 22, fade(KUL, a))
    matn(d, W / 2, y + 10, katta, 40, fade(rang, a), bold=True)
    tagchiziq(d, W / 2, y + 42, 120 * a, fade(rang, a))


def imzo(d, a=1.0):
    matn(d, W / 2, H - 42, KANAL, 22, fade(KUL, a))


def nuqta_band(d, x, y, s, size, rang, nuqta_rang):
    d.ellipse([(x - 5) * SS, (y - 5) * SS, (x + 5) * SS, (y + 5) * SS], fill=nuqta_rang)
    matn(d, x + 18, y, s, size, rang, anchor="lm")


# ---------------------------------------------------------------- tufelka geometriyasi
def yarim_en(u):
    """Bo'ylama o'q bo'yicha yarim kenglik (u=+1 old, to'mtoq; u=-1 orqa, ingichkaroq)."""
    if abs(u) >= 1:
        return 0.0
    b = (1 - u * u) ** 0.5
    if u < 0:
        b *= 1 - 0.28 * u * u
    else:
        b *= 1 - 0.06 * u * u
    return b


class Tufelka:
    """cx, cy — markaz; L, Wd — yarim uzunlik va yarim en (px); ang — old uchi yo'nalishi (radian);
    phi — bo'ylama o'q atrofida aylanish burchagi (og'iz chuqurchasi tomoni)."""

    def __init__(self, cx, cy, L, Wd, ang, phi=math.pi / 2):
        self.cx, self.cy, self.L, self.Wd, self.ang, self.phi = cx, cy, L, Wd, ang, phi
        self.ca, self.sa = math.cos(ang), math.sin(ang)

    def p(self, u, v):
        """Lokal (u, v) -> ekran (px, 1x masshtabda). v>0 — chap tomoni (old tomonga qaraganda)."""
        x = u * self.L
        y = -v * self.Wd
        # old yo'nalishi (ca, sa); chap normal (sa, -ca) -> ekranda v>0 "yuqori/chap"
        return (self.cx + x * self.ca + y * self.sa, self.cy + x * self.sa - y * self.ca)

    def ps(self, u, v):
        x, y = self.p(u, v)
        return (x * SS, y * SS)

    def chuqurcha(self, u):
        """Og'iz voronkasining siluetdagi botiqligi."""
        return 0.30 * math.exp(-((u - 0.22) / 0.30) ** 2) * (1 if u > -0.1 else math.exp(-((u + 0.1) / 0.08) ** 2))

    def kontur(self, n=90):
        s = math.sin(self.phi)
        ventral = max(0.0, s)       # og'iz pastki (v<0) tomonda ko'rinadi
        dorsal = max(0.0, -s)       # og'iz yuqori (v>0) tomonda ko'rinadi
        yuqori, pastki = [], []
        for i in range(n + 1):
            u = 1 - 2 * i / n
            u = math.copysign(abs(u) ** 0.85, u)
            hw = yarim_en(u)
            yuqori.append((u, hw * (1 - dorsal * self.chuqurcha(u))))
            pastki.append((u, -hw * (1 - ventral * self.chuqurcha(u))))
        return yuqori + pastki[::-1][1:-1]

    def normal_nuqtalar(self, n):
        """Kontur bo'ylab n ta nuqta, ekran koordinatasi va tashqi normal bilan."""
        k = [self.p(u, v) for u, v in self.kontur(200)]
        # perimetr bo'yicha teng qadam
        uz = [0.0]
        for i in range(1, len(k) + 1):
            a, b = k[i - 1], k[i % len(k)]
            uz.append(uz[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
        P = uz[-1]
        natija = []
        j = 0
        for m in range(n):
            s = P * m / n
            while uz[j + 1] < s:
                j += 1
            a, b = k[j], k[(j + 1) % len(k)]
            f = (s - uz[j]) / max(1e-6, uz[j + 1] - uz[j])
            x, y = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f
            tx, ty = b[0] - a[0], b[1] - a[1]
            tl = math.hypot(tx, ty) or 1
            # kontur soat strelkasiga qarshi/teskari — tashqi normalni markazdan tekshiramiz
            nx, ny = ty / tl, -tx / tl
            if (x - self.cx) * nx + (y - self.cy) * ny < 0:
                nx, ny = -nx, -ny
            natija.append((x, y, nx, ny, m / n))
        return natija


def ciz_tana(d, tf, t, tana=(70, 140, 125), chet=(150, 235, 205), kiprik=(150, 235, 205),
             kiprik_uz=16, kiprik_n=130, teskari=False, kip_a=1.0, granula=True, chet_w=3,
             kiprik_chastota=6.0, trixo=False, trixo_otish=0.0):
    kont = [tf.ps(u, v) for u, v in tf.kontur()]
    # kiprikchalar (metaxron to'lqin)
    if kip_a > 0:
        krang = mix(tana, kiprik, kip_a)
        for (x, y, nx, ny, s) in tf.normal_nuqtalar(kiprik_n):
            faza = 2 * math.pi * (kiprik_chastota * t * (-1 if teskari else 1) - 9 * s)
            # orqaga (dum tomonga) egilgan; teskari bo'lsa oldinga
            bx, by = -tf.ca, -tf.sa
            if teskari:
                bx, by = -bx, -by
            eg = 0.55 + 0.45 * math.sin(faza)
            dx, dy = nx * (1 - eg * 0.7) + bx * eg * 0.9, ny * (1 - eg * 0.7) + by * eg * 0.9
            dl = math.hypot(dx, dy) or 1
            ln = kiprik_uz * (0.85 + 0.15 * math.cos(faza))
            ex, ey = x + dx / dl * ln, y + dy / dl * ln
            mx, my = x + nx * ln * 0.55, y + ny * ln * 0.55
            d.line([(x * SS, y * SS), (mx * SS, my * SS), (ex * SS, ey * SS)], fill=krang, width=max(1, int(1.6 * SS)))
    # tana
    d.polygon(kont, fill=tana)
    # ichki ektoplazma halqasi
    ich = [tf.ps(u * 0.93, v * 0.86) for u, v in tf.kontur()]
    d.polygon(ich, fill=mix(tana, (255, 255, 255), 0.06))
    if granula:
        rnd = random.Random(7)
        for _ in range(70):
            u = rnd.uniform(-0.85, 0.85)
            v = rnd.uniform(-0.8, 0.8) * yarim_en(u)
            # sitoplazma oqimi (siklоz) — sekin aylanma siljish
            a = t * 0.25 + rnd.uniform(0, 6.28)
            u2 = u + 0.03 * math.cos(a)
            v2 = v + 0.03 * math.sin(a)
            x, y = tf.ps(u2, v2)
            r = rnd.uniform(1.2, 2.4) * SS * tf.L / 300
            d.ellipse([x - r, y - r, x + r, y + r], fill=mix(tana, (255, 255, 255), 0.18))
    if trixo:
        for (x, y, nx, ny, s) in tf.normal_nuqtalar(90):
            ix, iy = x - nx * 7, y - ny * 7
            d.line([(ix * SS, iy * SS), ((ix - nx * 7) * SS, (iy - ny * 7) * SS)],
                   fill=mix(tana, (255, 240, 200), 0.55), width=int(2 * SS))
            if trixo_otish > 0:
                L = 70 * trixo_otish * (0.7 + 0.3 * math.sin(s * 37))
                d.line([(x * SS, y * SS), ((x + nx * L) * SS, (y + ny * L) * SS)],
                       fill=(255, 240, 200), width=int(1.4 * SS))
    d.line(kont + [kont[0]], fill=chet, width=int(chet_w * SS), joint="curve")


def ciz_voronka(d, tf, rang, w=3):
    """Og'iz voronkasi (peristom) va hujayra og'zi, halqum."""
    s = math.sin(tf.phi)
    if s < 0.15:
        return
    pts = []
    for i in range(30):
        u = 0.62 - 0.64 * i / 29
        hw = yarim_en(u)
        v = -hw * (1 - tf.chuqurcha(u) * s) + 0.10
        pts.append(tf.ps(u, v))
    d.line(pts, fill=rang, width=int(w * SS), joint="curve")
    # halqum
    h = [tf.ps(-0.02, -0.42), tf.ps(-0.07, -0.30), tf.ps(-0.13, -0.14), tf.ps(-0.16, -0.02)]
    d.line(h, fill=rang, width=int(w * SS), joint="curve")


def doira(d, x, y, r, fill=None, outline=None, w=2):
    d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=fill,
              outline=outline, width=int(w * SS) if outline else 0)


def ellips(d, tf, u, v, a, b, fill, outline=None, w=2, burilish=0.0):
    """Tana ichida burilgan ellips (a — bo'ylama, b — ko'ndalang, px)."""
    cx, cy = tf.p(u, v)
    pts = []
    ang = tf.ang + burilish
    for i in range(48):
        th = 2 * math.pi * i / 48
        x, y = a * math.cos(th), b * math.sin(th)
        pts.append(((cx + x * math.cos(ang) - y * math.sin(ang)) * SS,
                    (cy + x * math.sin(ang) + y * math.cos(ang)) * SS))
    d.polygon(pts, fill=fill)
    if outline:
        d.line(pts + [pts[0]], fill=outline, width=int(w * SS))


def ciz_organoidlar(d, tf, t, alfa=1.0, tana=(70, 140, 125), yoruq=None, katta=True):
    """yoruq: ajratib ko'rsatilayotgan organoid nomi (yoki None)."""
    sc = tf.L / 330
    s = math.sin(tf.phi)
    c = math.cos(tf.phi)

    def rang(nom, asosiy):
        if yoruq is None or yoruq == nom:
            return mix(tana, asosiy, alfa)
        return mix(tana, asosiy, alfa * 0.45)

    # hazm vakuolalari: halqum tubida hosil bo'lib, aylanma yo'l bilan poroshitsaga boradi
    yol = [(-0.16, -0.02), (-0.35, 0.05), (-0.55, 0.10), (-0.62, 0.30), (-0.45, 0.42), (-0.15, 0.40),
           (0.20, 0.30), (0.42, 0.08), (0.40, -0.18), (0.12, -0.22), (-0.15, -0.32), (-0.40, -0.40),
           (-0.58, -0.48)]

    def yol_nuqta(f):
        f = max(0.0, min(0.999, f)) * (len(yol) - 1)
        i = int(f)
        k = f - i
        a, b = yol[i], yol[i + 1]
        return a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k

    T = 9.0
    for k in range(6):
        f = ((t + k * T / 6) % T) / T
        u, v = yol_nuqta(f)
        v = v * (1 if s >= 0 else -1)
        r = (7 + 5 * math.sin(math.pi * min(1, f * 3)) - 4 * f) * sc
        hazm = f  # rangi: yashil-to'q sariq -> jigarrang (hazm bo'lmoqda)
        fr = mix((120, 200, 90), (170, 120, 70), hazm)
        x, y = tf.p(u, v * 1.0)
        doira(d, x, y, max(2, r), fill=rang("hazm", fr), outline=rang("hazm", mix(fr, (255, 255, 255), 0.4)), w=1.2)

    # katta yadro (makronukleus)
    mu, mv = 0.06, 0.12 * (1 if s >= 0 else -1) * abs(s) + 0.0
    ellips(d, tf, mu, mv, 70 * sc, 42 * sc, fill=rang("katta", (120, 110, 210)),
           outline=rang("katta", (200, 190, 255)), w=2, burilish=0.12)
    # kichik yadro (mikronukleus)
    ku, kv = 0.12, (0.12 + 0.47) * (1 if s >= 0 else -1) * max(0.35, abs(s))
    x, y = tf.p(ku, kv)
    doira(d, x, y, 12 * sc, fill=rang("kichik", (240, 120, 200)), outline=rang("kichik", (255, 200, 240)), w=1.5)

    # qisqaruvchi vakuolalar (navbatma-navbat qisqaradi)
    for j, (u, v) in enumerate([(0.64, 0.34), (-0.60, 0.30)]):
        v = v * (1 if s >= 0 else -1)
        faza = (t / 3.0 + 0.5 * j) % 1.0
        # to'lib boradi, keyin tez qisqaradi
        if faza < 0.8:
            R = 6 + 15 * (faza / 0.8)
            kanal = 1.0 - 0.6 * (faza / 0.8)
        else:
            R = 21 * (1 - (faza - 0.8) / 0.2) + 3
            kanal = 0.4 + 3 * (faza - 0.8)
        R *= sc
        x, y = tf.p(u, v)
        kr = rang("qisqaruvchi", (140, 200, 255))
        for m in range(6):
            th = 2 * math.pi * m / 6 + 0.3
            L1, L2 = (R + 3) / SS * SS, (R + 40 * sc * (0.6 + 0.4 * kanal))
            # kanalcha (yulduzsimon)
            x1, y1 = x + math.cos(th) * (R + 2), y + math.sin(th) * (R + 2)
            x2, y2 = x + math.cos(th) * L2, y + math.sin(th) * L2
            d.line([(x1 * SS, y1 * SS), (x2 * SS, y2 * SS)], fill=kr, width=int((2.5 + 2 * kanal) * SS * sc))
            doira(d, x2, y2, 2.6 * sc * (0.6 + kanal), fill=kr)
        doira(d, x, y, R, fill=rang("qisqaruvchi", (170, 220, 255)), outline=rang("qisqaruvchi", (230, 245, 255)), w=1.5)

    # og'iz voronkasi va halqum
    ciz_voronka(d, tf, rang("ogiz", (255, 210, 120)), w=3 * sc)
    # poroshitsa
    if s > 0.2:
        x, y = tf.p(-0.62, -yarim_en(-0.62) * 0.97)
        doira(d, x, y, 5 * sc, fill=rang("poroshitsa", (255, 150, 90)))


# ---------------------------------------------------------------- fon zarrachalari
_rnd = random.Random(3)
ZARRA = [(_rnd.uniform(0, W), _rnd.uniform(0, H), _rnd.uniform(0.6, 2.0), _rnd.uniform(0, 6.28)) for _ in range(90)]


def fon_zarra(d, t, a=1.0):
    for x, y, r, f in ZARRA:
        yy = (y - t * 6 * r) % H
        xx = x + 6 * math.sin(t * 0.7 + f)
        doira(d, xx, yy, r, fill=fade((60, 80, 120), a))


# ---------------------------------------------------------------- sahnalar
T_KIRISH, T_MIKRO, T_HARAKAT, T_ORG, T_QISQA, T_OXIR = 0.0, 4.5, 15.0, 27.0, 53.0, 62.0


def s_kirish(d, t):
    fon_zarra(d, t)
    a = ramp(t, 0.2, 0.6)
    matn(d, W / 2, 210, "TUFELKA", 64, fade(YASHIL, a), bold=True)
    matn(d, W / 2, 275, "Paramecium caudatum", 28, fade(OQ, a))
    matn(d, W / 2, 320, "infuzoriya — kiprikli bir hujayrali", 22, fade(KUL, ramp(t, 0.6, 0.5)))
    # tufelka chapdan o'ngga suzib o'tadi
    x = -200 + t * 120
    yy = 640 + 20 * math.sin(t * 2.1)
    tf = Tufelka(x + 200, yy, 170, 62, 0.08 * math.sin(t * 1.3), phi=math.pi / 2 + 0.6 * math.sin(t * 4))
    ciz_tana(d, tf, t, kiprik_uz=11, kiprik_n=110)
    ciz_organoidlar(d, tf, t)
    b = ramp(t, 1.4, 0.5)
    matn(d, W / 2, 920, "Tirik ko‘rinishi · harakati · organoidlari", 24, fade(OQ, b))
    matn(d, W / 2, 965, "1 daqiqada", 24, fade(SARIQ, b), bold=True)
    imzo(d)


MIKRO_C, MIKRO_R = (360, 560), 300


def s_mikro(d, img, t):
    lt = t - T_MIKRO
    sarlavha(d, lt, 0, "Mikroskop ostida", "TIRIK TUFELKA", YASHIL)
    # ko'rish maydoni (yorug' maydon)
    cx, cy = MIKRO_C
    maydon = Image.new("RGB", (W * SS, H * SS), (200, 222, 205))
    md = ImageDraw.Draw(maydon)
    rnd = random.Random(11)
    # bakteriyalar va mayda zarrachalar
    for i in range(120):
        x = rnd.uniform(cx - MIKRO_R, cx + MIKRO_R)
        y = rnd.uniform(cy - MIKRO_R, cy + MIKRO_R)
        x += 4 * math.sin(lt * 1.5 + i)
        y += 4 * math.cos(lt * 1.3 + i * 0.7)
        if i % 3 == 0:
            md.line([(x * SS, y * SS), ((x + 4) * SS, (y + 1.5) * SS)], fill=(120, 150, 120), width=int(2 * SS))
        else:
            doira(md, x, y, rnd.uniform(0.8, 1.8), fill=(150, 175, 150))
    # tufelka egri yo'l bo'ylab suzadi, o'z o'qi atrofida aylanadi
    def yo(tt):
        return (cx - 210 + tt * 38, cy + 110 * math.sin(tt * 0.6) - 30)
    x, y = yo(lt)
    x2, y2 = yo(lt + 0.05)
    ang = math.atan2(y2 - y, x2 - x)
    tf = Tufelka(x, y, 95, 34, ang, phi=lt * 5.0)
    ciz_tana(md, tf, t, tana=(160, 190, 165), chet=(70, 105, 85), kiprik=(95, 130, 105), kiprik_uz=6,
             kiprik_n=90, granula=True, chet_w=2)
    ciz_organoidlar(md, tf, t, alfa=0.65, tana=(160, 190, 165))
    # aylana maska
    mask = Image.new("L", (W * SS, H * SS), 0)
    ImageDraw.Draw(mask).ellipse([(cx - MIKRO_R) * SS, (cy - MIKRO_R) * SS, (cx + MIKRO_R) * SS, (cy + MIKRO_R) * SS], fill=255)
    img.paste(maydon, (0, 0), mask)
    doira(d, cx, cy, MIKRO_R, outline=(60, 70, 95), w=10)
    # o'lcham chizig'i
    matn(d, cx + MIKRO_R - 40, cy + MIKRO_R - 30, "×100", 20, (60, 80, 70), bold=True)
    bandlar = [
        (0.8, "Chuchuk suvda (ko‘lmak, hovuz) yashaydi"),
        (3.0, "Uzunligi 0,2–0,3 mm — ko‘zga zo‘rg‘a ko‘rinadi"),
        (5.2, "Shakli tufli tagiga o‘xshaydi"),
        (7.4, "Bakteriyalar bilan oziqlanadi"),
    ]
    for i, (t0, s) in enumerate(bandlar):
        a = ramp(lt, t0, 0.5)
        nuqta_band(d, 60, 920 + i * 52, s, 23, fade(OQ, a), fade(YASHIL, a))
    imzo(d)


def s_harakat(d, t):
    lt = t - T_HARAKAT
    sarlavha(d, lt, 0, "Kiprikchalar yordamida", "HARAKATI", SARIQ)
    fon_zarra(d, t, 0.6)
    if lt < 6.5:
        # yaqin ko'rinish: kiprikchalar to'lqini, aylanish
        phi = math.pi / 2 + lt * 2.2
        tf = Tufelka(360, 470, 250, 88, -0.0, phi=phi)
        ciz_tana(d, tf, t, kiprik_uz=20, kiprik_n=150, kiprik_chastota=1.6)
        ciz_organoidlar(d, tf, t)
        # aylanish strelkasi (bo'ylama o'q)
        a = ramp(lt, 1.0, 0.5)
        d.line([(60 * SS, 470 * SS), (680 * SS, 470 * SS)], fill=fade((255, 255, 255), 0.25 * a), width=SS)
        ax, ay = 655, 470
        for k in range(14):
            th0 = lt * 4 + k * 0.4
            if k % 2:
                continue
        # aylanma strelka
        pts = []
        for k in range(25):
            th = -0.2 + 4.6 * k / 24
            pts.append(((ax + 18 * math.cos(th) * 0.45) * SS, (ay + 70 * math.sin(th)) * SS))
        d.line(pts, fill=fade(SARIQ, a), width=3 * SS, joint="curve")
        ex, ey = pts[-1]
        d.polygon([(ex - 9 * SS, ey - 2 * SS), (ex + 9 * SS, ey - 2 * SS), (ex, ey - 16 * SS)], fill=fade(SARIQ, a))
        # oldinga yo'nalish
        matn(d, 610, 360, "oldinga →", 22, fade(SARIQ, ramp(lt, 0.4)), bold=True)
        matn(d, 360, 640, "to‘mtoq old uchi bilan suzadi", 21, fade(KUL, ramp(lt, 0.4)))
        bandlar = [
            (0.3, "Minglab kiprikchalar eshkakdek uradi"),
            (2.0, "Urishi to‘lqinsimon — ketma-ket"),
            (3.6, "O‘z o‘qi atrofida aylanib,"),
            (3.6, "   spiral (vintsimon) yo‘l bilan suzadi"),
        ]
        for i, (t0, s) in enumerate(bandlar):
            a = ramp(lt, t0, 0.5)
            if s.startswith("   "):
                matn(d, 78, 920 + i * 52, s.strip(), 23, fade(OQ, a), anchor="lm")
            else:
                nuqta_band(d, 60, 920 + i * 52, s, 23, fade(OQ, a), fade(SARIQ, a))
        # spiral yo'l sxemasi
        b = ramp(lt, 3.8, 0.6)
        if b > 0:
            pts = []
            for k in range(160):
                xx = 80 + k * 3.6
                pts.append((xx * SS, (760 + 38 * math.sin(xx / 34)) * SS))
            n = int(len(pts) * min(1, (lt - 3.8) / 1.8))
            if n > 1:
                d.line(pts[:n], fill=fade((120, 220, 170), b), width=3 * SS, joint="curve")
            matn(d, 360, 830, "harakat yo‘li — spiral", 20, fade(KUL, b))
    else:
        # to'siqdan qochish reaksiyasi
        q = lt - 6.5
        tosiq = (560, 520)
        r = 60
        # to'siq (qum zarrasi)
        d.polygon([((tosiq[0] + r * math.cos(a) * (1 + 0.18 * math.sin(5 * a))) * SS,
                    (tosiq[1] + r * math.sin(a) * (1 + 0.18 * math.sin(5 * a))) * SS)
                   for a in [2 * math.pi * k / 40 for k in range(40)]], fill=(120, 105, 85))
        matn(d, tosiq[0], tosiq[1] + 90, "to‘siq", 20, KUL)
        # bosqichlar: 0–1.6 oldinga, 1.6–2.6 orqaga (kiprikchalar teskari), 2.6–3.4 burilish, 3.4– yangi yo'nalish
        start = (130, 520)
        hit_x = tosiq[0] - r - 165
        if q < 1.6:
            x = start[0] + (hit_x - start[0]) * ease(q / 1.6) ; y = 520; ang = 0.0; tes = False
        elif q < 2.6:
            k = ease((q - 1.6) / 1.0)
            x = hit_x - 80 * k; y = 520; ang = 0.0; tes = True
        elif q < 3.4:
            k = ease((q - 2.6) / 0.8)
            x = hit_x - 80; y = 520; ang = -1.0 * k; tes = False
        else:
            k = (q - 3.4) / 2.0
            x = hit_x - 80 + math.cos(-1.0) * 260 * k
            y = 520 + math.sin(-1.0) * 260 * k
            ang = -1.0; tes = False
        tf = Tufelka(x, y, 150, 54, ang, phi=math.pi / 2 + q * 5)
        ciz_tana(d, tf, t, kiprik_uz=13, kiprik_n=120, teskari=tes, kiprik_chastota=2.0)
        ciz_organoidlar(d, tf, t)
        if 1.6 <= q < 2.6:
            matn(d, 360, 700, "← orqaga suzadi (kiprikchalar teskari uradi)", 21, SARIQ, bold=True)
        elif 2.6 <= q < 3.6:
            matn(d, 360, 700, "↻ buriladi", 22, SARIQ, bold=True)
        elif q >= 3.6:
            matn(d, 360, 700, "yangi yo‘nalishda davom etadi ↗", 22, SARIQ, bold=True)
        a = ramp(q, 0.0, 0.5)
        nuqta_band(d, 60, 920, "To‘siqqa urilsa — orqaga chekinadi,", 23, fade(OQ, a), fade(SARIQ, a))
        matn(d, 78, 972, "burilib, boshqa tomonga suzadi", 23, fade(OQ, a), anchor="lm")
        b = ramp(q, 3.6, 0.5)
        nuqta_band(d, 60, 1036, "Bu — ta’sirlanish (javob reaksiyasi)", 23, fade(OQ, b), fade(SARIQ, b))
    imzo(d)


ORGANOIDLAR = [
    # (kalit, nomi, vazifasi (2 qator), (u, v) nuqta, yorliq tomoni, rang)
    ("pellikula", "Pellikula", ["Tanani qoplaydigan elastik qobiq —", "shaklini doimiy saqlaydi"], (0.85, 0.42), "R", (150, 235, 205)),
    ("kiprik", "Kiprikchalar", ["Harakatlantiradi va oziqni", "og‘iz voronkasiga haydaydi"], (0.30, 1.08), "R", (150, 235, 205)),
    ("ogiz", "Og‘iz voronkasi, hujayra og‘zi", ["Bakteriyalar og‘iz orqali", "halqumga tushadi"], (-0.02, -0.40), "L", (255, 210, 120)),
    ("hazm", "Hazm vakuolalari", ["Halqum tubida hosil bo‘ladi, sitoplazma", "bilan aylanib, oziqni hazm qiladi"], (0.40, -0.18), "L", (150, 210, 100)),
    ("poroshitsa", "Poroshitsa", ["Hazm bo‘lmagan qoldiqlar", "shu teshikdan chiqariladi"], (-0.62, -0.62), "L", (255, 150, 90)),
    ("qisqaruvchi", "Qisqaruvchi vakuolalar (2 ta)", ["Ortiqcha suvni chiqaradi;", "navbatma-navbat qisqaradi"], (0.64, 0.34), "R", (150, 210, 255)),
    ("katta", "Katta yadro", ["Modda almashinuvi va hayotiy", "jarayonlarni boshqaradi"], (0.20, 0.06), "L", (200, 190, 255)),
    ("kichik", "Kichik yadro", ["Ko‘payish va jinsiy jarayon", "(konjugatsiya)da qatnashadi"], (0.12, 0.59), "R", (255, 170, 225)),
    ("trixo", "Trixotsistlar", ["Himoya: xavf tug‘ilganda", "ingichka iplar otib chiqaradi"], (-0.30, -0.80), "L", (255, 240, 200)),
]
ORG_DT = 2.8
ORG_TF = dict(cx=360, cy=520, L=330, Wd=118)


def org_tf(t):
    # vertikal, old uchi tepada; sekin chayqaladi
    ang = -math.pi / 2 + 0.03 * math.sin(t * 0.9)
    return Tufelka(ORG_TF["cx"], ORG_TF["cy"] + 4 * math.sin(t * 1.1), ORG_TF["L"] * 0.92, ORG_TF["Wd"], ang, phi=math.pi / 2)


def s_organoid(d, t):
    lt = t - T_ORG
    sarlavha(d, lt, 0, "Tuzilishi", "ORGANOIDLARI", BINAFSHA, y=62)
    fon_zarra(d, t, 0.4)
    idx = int((lt - 0.8) // ORG_DT) if lt >= 0.8 else -1
    idx = min(idx, len(ORGANOIDLAR) - 1)
    kalit = ORGANOIDLAR[idx][0] if idx >= 0 else None
    tf = org_tf(t)
    trixo_t = (lt - 0.8 - 8 * ORG_DT) if kalit == "trixo" else -1
    otish = 0.0
    if trixo_t > 0.6:
        otish = ease(min(1, (trixo_t - 0.6) / 0.4)) * (1 - ease(max(0, (trixo_t - 1.9) / 0.6)))
    ciz_tana(d, tf, t, kiprik_uz=16, kiprik_n=150, kiprik_chastota=1.2,
             chet=(150, 235, 205) if kalit in (None, "pellikula") else (110, 180, 160),
             chet_w=5 if kalit == "pellikula" else 3,
             kip_a=1.0 if kalit in (None, "kiprik") else 0.55,
             trixo=(kalit == "trixo" or idx > 8), trixo_otish=otish)
    yor = None if kalit in (None, "pellikula", "kiprik", "trixo") else kalit
    ciz_organoidlar(d, tf, t, yoruq=yor)
    # yorliqlar (to'planib boradi)
    for j in range(idx + 1):
        k, nom, vaz, (u, v), tomon, rang = ORGANOIDLAR[j]
        a = ramp(lt, 0.8 + j * ORG_DT, 0.4)
        faol = (j == idx)
        x, y = tf.p(u, v)
        lx = 188 if tomon == "L" else 560
        if k == "kiprik":
            x, y = tf.p(0.30, 1.0)
            x -= 14
        ly = y
        rang_c = fade(rang, a * (1.0 if faol else 0.55))
        d.line([(x * SS, y * SS), ((lx + (12 if tomon == "L" else -12)) * SS, ly * SS)], fill=rang_c, width=2 * SS)
        doira(d, x, y, 4, fill=rang_c)
        qisqa = {"ogiz": "Hujayra og‘zi", "qisqaruvchi": "Qisqaruvchi", "hazm": "Hazm vakuolasi"}.get(k, nom)
        matn(d, lx, ly, qisqa, 18, rang_c, bold=faol, anchor="rm" if tomon == "L" else "lm")
    # pastki panel: nomi va vazifasi
    if idx >= 0:
        k, nom, vaz, _, _, rang = ORGANOIDLAR[idx]
        lt2 = lt - 0.8 - idx * ORG_DT
        a = ramp(lt2, 0.0, 0.35) * (1 - ramp(lt2, ORG_DT - 0.25, 0.25) if idx < len(ORGANOIDLAR) - 1 else 1)
        y0 = 935
        d.rounded_rectangle([40 * SS, (y0 - 50) * SS, 680 * SS, (y0 + 125) * SS], radius=18 * SS,
                            fill=fade((22, 30, 62), a), outline=fade(rang, a * 0.7), width=2 * SS)
        matn(d, 70, y0 - 16, f"{idx + 1}", 22, fade(KUL, a), bold=True, anchor="lm")
        matn(d, 102, y0 - 16, nom, 27, fade(rang, a), bold=True, anchor="lm")
        matn_qatorlar(d, 70, y0 + 34, vaz, 23, fade(OQ, a), anchor="lm")
    imzo(d)


QISQA = [
    ("Pellikula", "shaklni saqlaydi", (150, 235, 205)),
    ("Kiprikchalar", "harakat, oziqlanish", (150, 235, 205)),
    ("Hujayra og‘zi", "oziqni yutadi", (255, 210, 120)),
    ("Hazm vakuolasi", "hazm qiladi", (150, 210, 100)),
    ("Poroshitsa", "qoldiqni chiqaradi", (255, 150, 90)),
    ("Qisqaruvchi vak.", "ortiqcha suvni chiqaradi", (150, 210, 255)),
    ("Katta yadro", "hayotiy jarayonlar", (200, 190, 255)),
    ("Kichik yadro", "ko‘payish, konjugatsiya", (255, 170, 225)),
    ("Trixotsistlar", "himoya", (255, 240, 200)),
]


def s_qisqa(d, t):
    lt = t - T_QISQA
    fon_zarra(d, t, 0.5)
    matn(d, W / 2, 90, "Qisqacha", 44, fade(SARIQ, ramp(lt, 0, 0.4)), bold=True)
    for i, (nom, vaz, rang) in enumerate(QISQA):
        a = ramp(lt, 0.3 + i * 0.32, 0.35)
        y = 185 + i * 74
        doira(d, 70, y, 9, fill=fade(rang, a))
        matn(d, 95, y - 13, nom, 26, fade(rang, a), bold=True, anchor="lm")
        matn(d, 95, y + 19, vaz, 21, fade(OQ, a), anchor="lm")
    b = ramp(lt, 3.6, 0.5)
    matn(d, W / 2, 880, "Ko‘payishi: ko‘ndalangiga ikkiga bo‘linadi", 23, fade(OQ, b))
    matn(d, W / 2, 925, "Jinsiy jarayon: konjugatsiya", 23, fade(OQ, b))
    c = ramp(lt, 5.0, 0.5)
    matn(d, W / 2, 1030, "Saqlab qo‘ying va do‘stlaringizga ulashing!", 23, fade(SARIQ, c), bold=True)
    matn(d, W / 2, 1090, KANAL, 30, fade(YASHIL, c), bold=True)


DAVOM = T_OXIR


def kadr(i):
    t = i / FPS
    img = Image.new("RGB", (W * SS, H * SS), BG)
    d = ImageDraw.Draw(img)
    if t < T_MIKRO:
        s_kirish(d, t); t0, t1 = 0, T_MIKRO
    elif t < T_HARAKAT:
        s_mikro(d, img, t); t0, t1 = T_MIKRO, T_HARAKAT
    elif t < T_ORG:
        s_harakat(d, t); t0, t1 = T_HARAKAT, T_ORG
    elif t < T_QISQA:
        s_organoid(d, t); t0, t1 = T_ORG, T_QISQA
    else:
        s_qisqa(d, t); t0, t1 = T_QISQA, T_OXIR + 1
    img = img.resize((W, H), Image.LANCZOS)
    # sahnalar orasida qorong'ilashish
    k = min(1.0, (t - t0) / 0.3 if t0 > 0 else 1.0, (t1 - t) / 0.3)
    if k < 1:
        img = Image.blend(Image.new("RGB", (W, H), BG), img, max(0, k))
    return img.tobytes()


def main():
    out = sys.argv[1]
    if len(sys.argv) > 2 and sys.argv[2] == "--kadr":
        t = float(sys.argv[3])
        Image.frombytes("RGB", (W, H), kadr(int(t * FPS))).save(sys.argv[4])
        return
    n = int(DAVOM * FPS)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "20",
                           "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for b in p.imap(kadr, range(n), chunksize=8):
            ff.stdin.write(b)
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    main()
