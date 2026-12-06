#!/usr/bin/env python3
"""Haftalik test PDF yasaydi.

Ishlatish: python3 scripts/pdf_test.py testlar/2026-12-13.json navbat/fayllar/haftalik-test-2026-12-13.pdf

JSON: {"raqam": 1, "sana": "13-dekabr 2026", "mavzu": "...",
       "savollar": [{"savol": "...", "variantlar": ["..","..","..",".."], "togri": 1}, ...]}
"""
import json
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table,
                                TableStyle)

FONTS = Path(__file__).resolve().parent / "fonts"
pdfmetrics.registerFont(TTFont("DV", str(FONTS / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("DVB", str(FONTS / "DejaVuSans-Bold.ttf")))

ASOSIY = colors.HexColor("#1F5C99")
sarlavha = ParagraphStyle("s", fontName="DVB", fontSize=17, leading=22, textColor=ASOSIY)
kichik = ParagraphStyle("k", fontName="DV", fontSize=10, leading=14, textColor=colors.HexColor("#555555"))
savol_s = ParagraphStyle("q", fontName="DVB", fontSize=11, leading=15, spaceAfter=3)
var_s = ParagraphStyle("v", fontName="DV", fontSize=10.5, leading=14)


def main(kirish, chiqish):
    d = json.loads(Path(kirish).read_text(encoding="utf-8"))
    Path(chiqish).parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(chiqish, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm,
                            topMargin=15 * mm, bottomMargin=15 * mm,
                            title=f"Haftalik test №{d['raqam']}", author="@kimyo_noldann")
    el = [Paragraph(f"Haftalik test №{d['raqam']}", sarlavha),
          Paragraph(f"{d['mavzu']} · {d['sana']} · @kimyo_noldann", kichik),
          Spacer(1, 3 * mm),
          Paragraph("F.I.Sh.: ______________________________   Sinf: ________   Ball: ____ / "
                    f"{len(d['savollar'])}", var_s),
          Spacer(1, 6 * mm)]
    for i, q in enumerate(d["savollar"], 1):
        harflar = "ABCD"
        var = [[Paragraph(f"<b>{harflar[j]})</b> {v}", var_s) for j, v in enumerate(q["variantlar"])]]
        t = Table([var[0][:2], var[0][2:]], colWidths=[87 * mm, 87 * mm])
        t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 1),
                               ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
        el.append(KeepTogether([Paragraph(f"{i}. {q['savol']}", savol_s), t, Spacer(1, 4 * mm)]))

    # Javoblar varaqasi
    el += [PageBreak(), Paragraph("Javoblar varaqasi", ParagraphStyle(
        "j", parent=sarlavha, fontSize=13, leading=17, spaceAfter=4)),
           Paragraph("F.I.Sh.: ______________________________   Sinf: ________", var_s),
           Spacer(1, 4 * mm)]
    n = len(d["savollar"])
    qator = [["№", "A", "B", "C", "D"] * 2]
    yarim = (n + 1) // 2
    for i in range(yarim):
        r = [str(i + 1), "○", "○", "○", "○"]
        r += [str(i + 1 + yarim), "○", "○", "○", "○"] if i + yarim < n else [""] * 5
        qator.append(r)
    jt = Table(qator, colWidths=[12 * mm] + [12 * mm] * 4 + [12 * mm] + [12 * mm] * 4)
    jt.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "DV"), ("FONTNAME", (0, 0), (-1, 0), "DVB"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"), ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#BBBBBB")),
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E8F0F8")),
        ("LINEAFTER", (4, 0), (4, -1), 1.2, ASOSIY)]))
    el.append(jt)
    el.append(Spacer(1, 4 * mm))
    el.append(Paragraph("Javoblar kanalda shu kuni soat 20:00 da e’lon qilinadi.", kichik))
    doc.build(el)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
