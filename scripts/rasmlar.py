#!/usr/bin/env python3
"""Kun misoli rasmlari uchun SVG yordamchilari. SVG -> PNG: rsvg-convert.

Har bir funksiya SVG matnini qaytaradi; saqla(svg, yo'l) PNG yozadi.
Shrift: DejaVu Sans. Burchakda kanal nomi.
"""
import subprocess
import tempfile
from pathlib import Path

W, H = 1100, 760
RANG = {"asosiy": "#1F5C99", "qizil": "#d9534f", "yashil": "#4f8a2b", "kulrang": "#888"}


def ramka(ichki, sarlavha, kanal="@biokimyoatm", w=W, h=H):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'font-family="DejaVu Sans"><rect width="{w}" height="{h}" fill="#fff"/>'
            f'<text x="{w/2}" y="50" text-anchor="middle" font-size="30" font-weight="bold" fill="{RANG["asosiy"]}">{sarlavha}</text>'
            f'{ichki}<text x="{w-20}" y="{h-15}" text-anchor="end" font-size="20" fill="{RANG["kulrang"]}">{kanal}</text></svg>')


def raqam(x, y, n):
    return (f'<circle cx="{x}" cy="{y}" r="26" fill="{RANG["qizil"]}"/>'
            f'<text x="{x}" y="{y+12}" text-anchor="middle" font-size="34" font-weight="bold" fill="#fff">{n}</text>')


def orbitallar(qavatlar, sarlavha, kanal):
    """qavatlar: [("1s", ["↑↓"]), ("2p", ["↑↓", "↑", "↑"]), ...] — elektron-grafik formula."""
    K, ORA = 110, 60
    jami = sum(len(k) * K for _, k in qavatlar) + ORA * (len(qavatlar) - 1)
    ichki, x, y = "", (W - jami) / 2, 300
    for nom, kataklar in qavatlar:
        ichki += f'<text x="{x + len(kataklar) * K / 2}" y="{y + K + 55}" text-anchor="middle" font-size="40">{nom}</text>'
        for k in kataklar:
            ichki += f'<rect x="{x}" y="{y}" width="{K}" height="{K}" fill="#f4f8fc" stroke="#1F5C99" stroke-width="4"/>'
            ichki += f'<text x="{x + K / 2}" y="{y + K * 0.72}" text-anchor="middle" font-size="64" fill="#1F5C99">{k}</text>'
            x += K
        x += ORA
    return ramka(ichki, sarlavha, kanal)


def saqla(svg, png, w=W):
    with tempfile.NamedTemporaryFile("w", suffix=".svg", delete=False) as f:
        f.write(svg)
    Path(png).parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["rsvg-convert", "-w", str(w), f.name, "-o", str(png)], check=True)
