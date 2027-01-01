#!/usr/bin/env python3
"""Haftalik test (milliy sertifikat formatida) va uning javoblari uchun PDF yasaydi.

Ishlatish:
  python3 scripts/pdf_test.py testlar/SANA.json navbat/fayllar/haftalik-test-SANA.pdf
  python3 scripts/pdf_test.py testlar/SANA.json navbat/fayllar/javoblar-SANA.pdf --javoblar

JSON tuzilishi:
{
  "raqam": 1, "sana": "13-dekabr 2026", "mavzu": "...", "vaqt": "180 daqiqa",
  "yopiq":  [{"savol": "...", "variantlar": [4 ta], "togri": 0-3, "izoh": "..."}],          # 1–32
  "moslashtirish": [{"savol": "...", "chap": [...], "ong": [...], "javob": "1–A, 2–C, ..."}], # 33–35
  "ochiq":  [{"savol": "...", "javob": "..."}],                                             # 36–40
  "yozma":  [{"savol": "...", "ball": 25, "yechim": "...", "baholash": "..."}]             # 41–43
}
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
from reportlab.platypus import (KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer,
                                Table, TableStyle)

FONTS = Path(__file__).resolve().parent / "fonts"
pdfmetrics.registerFont(TTFont("DV", str(FONTS / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("DVB", str(FONTS / "DejaVuSans-Bold.ttf")))

ASOSIY = colors.HexColor("#1F5C99")
FON = colors.HexColor("#E8F0F8")
CHIZIQ = colors.HexColor("#BBBBBB")
sarlavha = ParagraphStyle("s", fontName="DVB", fontSize=17, leading=22, textColor=ASOSIY)
bolim = ParagraphStyle("b", fontName="DVB", fontSize=12.5, leading=17, textColor=ASOSIY,
                       spaceBefore=4, spaceAfter=4)
kichik = ParagraphStyle("k", fontName="DV", fontSize=9.5, leading=13, textColor=colors.HexColor("#555555"))
savol_s = ParagraphStyle("q", fontName="DVB", fontSize=10.5, leading=14.5, spaceAfter=3)
var_s = ParagraphStyle("v", fontName="DV", fontSize=10, leading=13.5)
H = "ABCDEFGH"


def br(t):
    return t.replace("\n", "<br/>")


def umumiy_shartli(m):
    """33–35 bitta umumiy shart va bitta javoblar ro'yxati bilan berilganmi (har birida bitta topshiriq)."""
    return len(m) > 1 and all(len(q["chap"]) == 1 and (q["savol"], q["ong"]) == (m[0]["savol"], m[0]["ong"]) for q in m)


def bosh(d, el, javoblar=False):
    nom = "Javoblar va yechimlar" if javoblar else "Haftalik test"
    fmt = d.get("format_nomi", "milliy sertifikat formatida")
    el += [Paragraph(f"{nom} №{d['raqam']} · {fmt}", sarlavha),
           Paragraph(f"{d['mavzu']} · {d['sana']} · {d.get('kanal', '@kimyo_noldann')}", kichik), Spacer(1, 3 * mm)]


def test_pdf(d, el):
    bosh(d, el)
    for k in ("moslashtirish", "ochiq", "yozma"):
        d.setdefault(k, [])
    n1, n2, n3 = len(d["yopiq"]), len(d["moslashtirish"]), len(d["ochiq"])
    jami = n1 + n2 + n3 + len(d["yozma"])
    el += [Paragraph(f"F.I.Sh.: ______________________________   Sinf: ________   "
                     f"Vaqt: {d.get('vaqt', '180 daqiqa')}", var_s), Spacer(1, 2 * mm),
           Paragraph(f"Jami {jami} ta topshiriq. 1–{n1}: bitta to‘g‘ri javobli test." + (
                     f" {n1 + 1}–{n1 + n2}: moslashtirish. {n1 + n2 + 1}–{n1 + n2 + n3}: javobni yozing. "
                     f"{n1 + n2 + n3 + 1}–{jami}: yozma masalalar (to‘liq yechim bilan)." if jami > n1 else ""), kichik),
           Spacer(1, 4 * mm), Paragraph("1-qism. Bitta to‘g‘ri javobli testlar", bolim)]
    for i, q in enumerate(d["yopiq"], 1):
        v = [Paragraph(f"<b>{H[j]})</b> {x}", var_s) for j, x in enumerate(q["variantlar"])]
        t = Table([v[:2], v[2:]], colWidths=[87 * mm, 87 * mm])
        t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 1),
                               ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
        el.append(KeepTogether([Paragraph(f"{i}. {br(q['savol'])}", savol_s), t, Spacer(1, 3 * mm)]))

    if n2:
        el.append(Paragraph("2-qism. Moslashtirish", bolim))
    if n2:
        el.append(Paragraph("Shart uchala topshiriq uchun umumiy. Har bir topshiriqqa A–F dan mos javobni tanlang."
                        if umumiy_shartli(d["moslashtirish"]) else
                        "Chap ustundagi har bir bandga o‘ng ustundan mos javobni tanlang "
                        "(javoblar takrorlanishi mumkin, ba’zilari ortiqcha).", kichik))
    el.append(Spacer(1, 2 * mm))
    if umumiy_shartli(d["moslashtirish"]):  # rasmiy format: bitta shart, 3 ta topshiriq, bitta A–F ro'yxat
        q0 = d["moslashtirish"][0]
        chap = [Paragraph(f"<b>{k}.</b> {q['chap'][0]}<br/>Javob: ______", var_s)
                for k, q in enumerate(d["moslashtirish"], n1 + 1)]
        ong = [Paragraph(f"<b>{H[r]})</b> {x}", var_s) for r, x in enumerate(q0["ong"])]
        bosh_q = [Paragraph("<b>Topshiriqlar</b>", var_s), Paragraph("<b>Javob variantlari</b>", var_s)]
        t = Table([bosh_q, [[y for x in chap for y in (x, Spacer(1, 2.5 * mm))], ong]], colWidths=[124 * mm, 50 * mm])
        t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.4, CHIZIQ), ("BACKGROUND", (0, 0), (-1, 0), FON),
                               ("VALIGN", (0, 0), (-1, -1), "TOP")]))
        el.append(KeepTogether([Paragraph(f"{n1 + 1}–{n1 + n2}. {br(q0['savol'])}", savol_s), t, Spacer(1, 4 * mm)]))
    for k, q in enumerate([] if umumiy_shartli(d["moslashtirish"]) else d["moslashtirish"], n1 + 1):
        qator = []
        for r in range(max(len(q["chap"]), len(q["ong"]))):
            c = f"{r + 1}) {q['chap'][r]}" if r < len(q["chap"]) else ""
            o = f"{H[r]}) {q['ong'][r]}" if r < len(q["ong"]) else ""
            qator.append([Paragraph(c, var_s), Paragraph(o, var_s)])
        t = Table(qator, colWidths=[87 * mm, 87 * mm])
        t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 1),
                               ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
        bandlar = "  ".join(f"{r + 1}–___" for r in range(len(q["chap"])))
        el.append(KeepTogether([Paragraph(f"{k}. {br(q['savol'])}", savol_s), t,
                                Paragraph(f"Javob: {bandlar}", var_s), Spacer(1, 4 * mm)]))

    if n3:
        el.append(Paragraph("3-qism. Javobni yozing", bolim))
    for k, q in enumerate(d["ochiq"], n1 + n2 + 1):
        el.append(KeepTogether([Paragraph(f"{k}. {br(q['savol'])}", savol_s),
                                Paragraph("Javob: ______________________", var_s), Spacer(1, 4 * mm)]))

    if d["yozma"]:
        el.append(PageBreak())
        el.append(Paragraph("4-qism. Yozma masalalar", bolim))
        for k, q in enumerate(d["yozma"], n1 + n2 + n3 + 1):
            el.append(KeepTogether([Paragraph(f"{k}. ({q.get('ball', 25)} ball) {br(q['savol'])}", savol_s),
                                    Spacer(1, 4 * mm)]))
        el.append(Paragraph("Yozma masalalarni alohida varaqda to‘liq yechim bilan bajaring.", kichik))

    # Javoblar varaqasi (1-qism uchun)
    el += [PageBreak(), Paragraph("Javoblar varaqasi (1-qism)", bolim),
           Paragraph("F.I.Sh.: ______________________________   Sinf: ________", var_s), Spacer(1, 4 * mm)]
    yarim = (n1 + 1) // 2
    qator = [["№", "A", "B", "C", "D"] * 2]
    for i in range(yarim):
        r = [str(i + 1)] + ["○"] * 4
        r += ([str(i + 1 + yarim)] + ["○"] * 4) if i + yarim < n1 else [""] * 5
        qator.append(r)
    jt = Table(qator, colWidths=[12 * mm] * 10)
    jt.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "DV"), ("FONTNAME", (0, 0), (-1, 0), "DVB"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"), ("GRID", (0, 0), (-1, -1), 0.4, CHIZIQ),
        ("BACKGROUND", (0, 0), (-1, 0), FON), ("LINEAFTER", (4, 0), (4, -1), 1.2, ASOSIY)]))
    el += [jt, Spacer(1, 4 * mm),
           Paragraph("Javoblar va to‘liq yechimlar ertaga kanalda e’lon qilinadi.", kichik)]


def javob_pdf(d, el):
    for k in ("moslashtirish", "ochiq", "yozma"):
        d.setdefault(k, [])
    bosh(d, el, javoblar=True)
    n1, n2, n3 = len(d["yopiq"]), len(d["moslashtirish"]), len(d["ochiq"])
    el.append(Paragraph("1-qism. Testlar kaliti", bolim))
    qator, r = [], []
    for i, q in enumerate(d["yopiq"], 1):
        r.append(f"{i} – {H[q['togri']]}")
        if len(r) == 8:
            qator.append(r)
            r = []
    if r:
        qator.append(r + [""] * (8 - len(r)))
    t = Table(qator, colWidths=[21.5 * mm] * 8)
    t.setStyle(TableStyle([("FONTNAME", (0, 0), (-1, -1), "DV"), ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                           ("GRID", (0, 0), (-1, -1), 0.4, CHIZIQ)]))
    el += [t, Spacer(1, 3 * mm)]
    izohlar = [(i, q["izoh"]) for i, q in enumerate(d["yopiq"], 1) if q.get("izoh")]
    if izohlar:
        el.append(Paragraph("Qisqa izohlar:", savol_s))
        for i, z in izohlar:
            el.append(Paragraph(f"<b>{i}.</b> {br(z)}", var_s))
    if n2:
        el.append(Paragraph("2-qism. Moslashtirish", bolim))
    for k, q in enumerate(d["moslashtirish"], n1 + 1):
        el.append(Paragraph(f"<b>{k}.</b> {q['javob'][2:] if len(q['chap']) == 1 else q['javob']}", var_s))
    if n3:
        el.append(Paragraph("3-qism. Javobni yozing", bolim))
    for k, q in enumerate(d["ochiq"], n1 + n2 + 1):
        el.append(Paragraph(f"<b>{k}.</b> {br(q['javob'])}", var_s))
    if d["yozma"]:
        el += [PageBreak(), Paragraph("4-qism. Yozma masalalar yechimi", bolim)]
    for k, q in enumerate(d["yozma"], n1 + n2 + n3 + 1):
        blok = [Paragraph(f"{k}. {br(q['savol'])}", savol_s),
                Paragraph(f"<b>Yechim:</b><br/>{br(q['yechim'])}", var_s)]
        if q.get("baholash"):
            blok.append(Paragraph(f"<b>Baholash:</b> {br(q['baholash'])}", kichik))
        blok.append(Spacer(1, 4 * mm))
        el.append(KeepTogether(blok))


def main(kirish, chiqish, javoblar=False):
    d = json.loads(Path(kirish).read_text(encoding="utf-8"))
    Path(chiqish).parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(chiqish, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm,
                            topMargin=15 * mm, bottomMargin=15 * mm, author="@kimyo_noldann",
                            title=f"{'Javoblar' if javoblar else 'Haftalik test'} №{d['raqam']}")
    el = []
    (javob_pdf if javoblar else test_pdf)(d, el)
    doc.build(el)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], "--javoblar" in sys.argv)
