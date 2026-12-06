import sys
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from pdf_test import (ASOSIY, CHIZIQ, FON, bolim, kichik, sarlavha, savol_s, var_s)  # shriftlar ham ro'yxatga olinadi
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

OUT = "navbat/fayllar/kimyo-qollanma-kimyo-noldann.pdf"


def jadval(rows, widths, header=True):
    t = Table([[Paragraph(str(c), var_s) for c in r] for r in rows], colWidths=widths)
    st = [("GRID", (0, 0), (-1, -1), 0.4, CHIZIQ), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
          ("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]
    if header:
        st.append(("BACKGROUND", (0, 0), (-1, 0), FON))
    t.setStyle(TableStyle(st))
    return t


el = [Paragraph("Kimyo: asosiy formulalar va 40 ta test", sarlavha),
      Paragraph("Bepul qo‘llanma · @kimyo_noldann · do‘stlaringizga ulashing!", kichik), Spacer(1, 5 * mm),
      Paragraph("1. Asosiy formulalar", bolim),
      jadval([["Kattalik", "Formula", "Izoh"],
              ["Modda miqdori", "n = m / M = V / 22,4 = N / Nₐ", "n — mol, V — litr (n.sh.), Nₐ = 6,02·10²³"],
              ["Elementning massa ulushi", "ω(E) = k · Ar(E) / Mr · 100%", "k — formuladagi atomlar soni"],
              ["Eritmaning massa ulushi", "ω = m(modda) / m(eritma) · 100%", "m(eritma) = m(modda) + m(suv)"],
              ["Molyar konsentratsiya", "C = n / V", "mol/l, V — eritma hajmi (litr)"],
              ["Zichlik", "ρ = m / V", "m(eritma) = ρ · V"],
              ["Gazning nisbiy zichligi", "D = M₁ / M₂", "M = 2 · D(H₂) = 29 · D(havo)"],
              ["Mahsulot unumi", "η = m(amaliy) / m(nazariy) · 100%", "hajm yoki mol bilan ham hisoblanadi"],
              ["Gaz holat tenglamasi", "PV = nRT", "R = 8,314 J/(mol·K), T = t + 273"],
              ["Vant-Goff qoidasi", "v₂ / v₁ = γ^(Δt/10)", "γ — harorat koeffitsienti (odatda 2–4)"]],
             [42 * mm, 62 * mm, 70 * mm]),
      Spacer(1, 2 * mm), Paragraph("2. Ko‘p ishlatiladigan nisbiy atom massalari", bolim),
      jadval([["H — 1", "C — 12", "N — 14", "O — 16", "Na — 23", "Mg — 24"],
              ["Al — 27", "S — 32", "Cl — 35,5", "K — 39", "Ca — 40", "Fe — 56"],
              ["Cu — 64", "Zn — 65", "Br — 80", "Ag — 108", "Ba — 137", "P — 31"]], [29 * mm] * 6, header=False),
      Spacer(1, 2 * mm), Paragraph("3. Muhim ionlar", bolim),
      jadval([["Ion", "Nomi", "Ion", "Nomi"],
              ["NO₃⁻", "nitrat", "OH⁻", "gidroksid"],
              ["SO₄²⁻", "sulfat", "NH₄⁺", "ammoniy"],
              ["SO₃²⁻", "sulfit", "Cl⁻", "xlorid"],
              ["CO₃²⁻", "karbonat", "S²⁻", "sulfid"],
              ["HCO₃⁻", "gidrokarbonat", "PO₄³⁻", "fosfat"]], [25 * mm, 62 * mm, 25 * mm, 62 * mm]),
      Spacer(1, 2 * mm), Paragraph("4. Metallarning aktivlik qatori", bolim),
      Paragraph("Li  K  Ba  Ca  Na  Mg  Al  Zn  Fe  Ni  Sn  Pb  <b>(H)</b>  Cu  Hg  Ag  Pt  Au", savol_s),
      Paragraph("Vodoroddan chapdagi metallar kislotalardan (HCl, suyultirilgan H₂SO₄) vodorodni siqib chiqaradi. "
                "Har bir metall o‘zidan o‘ngdagi metallni tuzi eritmasidan siqib chiqaradi.", var_s),
      Spacer(1, 2 * mm), Paragraph("5. Indikatorlar", bolim),
      jadval([["Indikator", "Kislotali muhit", "Neytral muhit", "Ishqoriy muhit"],
              ["Lakmus", "qizil", "binafsha", "ko‘k"],
              ["Fenolftalein", "rangsiz", "rangsiz", "malina rang"],
              ["Metiloranj", "pushti-qizil", "to‘q sariq", "sariq"]], [40 * mm, 45 * mm, 44 * mm, 45 * mm]),
      PageBreak(), Paragraph("6. 40 ta test", bolim)]

T = [
    ("Qaysi oksid asosli oksid?", ["CO₂", "SO₃", "CaO", "P₂O₅"], 2),
    ("Qaysi oksid kislotali oksid?", ["Na₂O", "SO₂", "MgO", "K₂O"], 1),
    ("Qaysi modda kislota?", ["NaOH", "KCl", "CaO", "HNO₃"], 3),
    ("Qaysi asos ishqor (suvda eriydigan asos)?", ["Cu(OH)₂", "Fe(OH)₃", "KOH", "Al(OH)₃"], 2),
    ("Kislotali muhitda lakmus qanday rangga kiradi?", ["ko‘k", "qizil", "binafsha", "rangsiz"], 1),
    ("Ishqoriy muhitda fenolftalein qanday rangga kiradi?", ["rangsiz", "sariq", "malina rang", "yashil"], 2),
    ("NaCl ning nomi qanday?", ["natriy xlorid", "natriy sulfat", "natriy karbonat", "natriy nitrat"], 0),
    ("CaCO₃ ning nomi qanday?", ["kalsiy karbonat", "kalsiy karbid", "kalsiy sulfat", "kalsiy oksid"], 0),
    ("H₂SO₄ da oltingugurtning oksidlanish darajasi qancha?", ["+4", "+6", "+2", "−2"], 1),
    ("KMnO₄ da marganesning oksidlanish darajasi qancha?", ["+2", "+4", "+6", "+7"], 3),
    ("Qaysi metall xona haroratida suv bilan shiddatli reaksiyaga kirishadi?", ["Cu", "Fe", "Na", "Ag"], 2),
    ("Qaysi metall xlorid kislotadan vodorodni siqib chiqarmaydi?", ["Zn", "Mg", "Fe", "Cu"], 3),
    ("Zn + 2HCl → ? reaksiya mahsulotlari qaysi?", ["ZnCl₂ + H₂", "ZnCl + H₂", "ZnCl₂ + H₂O", "ZnH₂ + Cl₂"], 0),
    ("Neytrallanish reaksiyasi: kislota + … → tuz + suv", ["metall", "asos", "kislotali oksid", "tuz"], 1),
    ("200 g eritmada 20 g tuz bor. Tuzning massa ulushi qancha?", ["20%", "10%", "5%", "2%"], 1),
    ("300 g 5% li eritmada necha gramm erigan modda bor?", ["15 g", "30 g", "5 g", "60 g"], 0),
    ("0,5 l eritmada 0,2 mol modda bor. Molyar konsentratsiya qancha?", ["0,1 mol/l", "0,4 mol/l", "1 mol/l", "2,5 mol/l"], 1),
    ("1 l eritmada 40 g NaOH bor. Molyar konsentratsiya qancha?", ["0,5 mol/l", "1 mol/l", "2 mol/l", "4 mol/l"], 1),
    ("CaCO₃ → CaO + CO₂ qanday reaksiya turiga kiradi?", ["birikish", "parchalanish", "o‘rin olish", "almashinish"], 1),
    ("Fe + CuSO₄ → FeSO₄ + Cu qanday reaksiya turiga kiradi?", ["birikish", "parchalanish", "o‘rin olish", "almashinish"], 2),
    ("NaOH + HCl → NaCl + H₂O qanday reaksiya turiga kiradi?", ["o‘rin olish", "birikish", "almashinish", "parchalanish"], 2),
    ("Qaysi gaz yonmaydi va yonishni ham ta’minlamaydi?", ["H₂", "CH₄", "CO₂", "O₂"], 2),
    ("Galogenlar davriy jadvalning qaysi guruhida joylashgan?", ["IA", "IIA", "VIA", "VIIA"], 3),
    ("Ishqoriy metallar qaysi guruhda joylashgan?", ["IA", "IIA", "IIIA", "VIIIA"], 0),
    ("Qaysi suyuqlik elektr tokini o‘tkazadi?", ["shakar eritmasi", "distillangan suv", "osh tuzi eritmasi", "spirt"], 2),
    ("Na₂SO₄ to‘liq dissotsilanganda nechta ion hosil bo‘ladi?", ["2", "3", "4", "7"], 1),
    ("Qaysi kation sulfat ioni bilan oq cho‘kma hosil qiladi?", ["Na⁺", "K⁺", "Ba²⁺", "NH₄⁺"], 2),
    ("Xlorid ionini aniqlash uchun qaysi reaktiv ishlatiladi?", ["BaCl₂", "AgNO₃", "NaOH", "HCl"], 1),
    ("Qaysi gaz o‘tkir hidli?", ["N₂", "O₂", "NH₃", "CO₂"], 2),
    ("Organik moddalar tarkibidagi asosiy element qaysi?", ["kremniy", "uglerod", "azot", "kislorod"], 1),
    ("Alkanlarning umumiy formulasi qaysi?", ["CₙH₂ₙ", "CₙH₂ₙ₋₂", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₆"], 2),
    ("Etil spirtining formulasi qaysi?", ["CH₃OH", "C₂H₅OH", "CH₃COOH", "C₂H₆"], 1),
    ("Sirka kislotaning formulasi qaysi?", ["HCOOH", "C₂H₅OH", "CH₃CHO", "CH₃COOH"], 3),
    ("Propanning formulasi qaysi?", ["C₃H₆", "C₃H₄", "C₃H₈", "C₄H₁₀"], 2),
    ("2 mol natriy suv bilan reaksiyaga kirishganda n.sh. da necha litr vodorod ajraladi?", ["11,2 l", "22,4 l", "44,8 l", "5,6 l"], 1),
    ("10 g CaCO₃ to‘liq parchalanganda n.sh. da necha litr CO₂ ajraladi?", ["2,24 l", "4,48 l", "22,4 l", "1,12 l"], 0),
    ("6,5 g rux xlorid kislota bilan to‘liq reaksiyaga kirishsa, necha gramm vodorod ajraladi?", ["0,1 g", "2 g", "0,4 g", "0,2 g"], 3),
    ("Harorat koeffitsienti 2 ga teng. Harorat 10 °C ga oshirilsa, reaksiya tezligi necha marta ortadi?", ["2", "4", "10", "20"], 0),
    ("Katalizator nima qiladi?", ["muvozanatni siljitadi", "reaksiyani tezlashtiradi, o‘zi sarflanmaydi",
                                 "mahsulot massasini oshiradi", "reaksiyani to‘xtatadi"], 1),
    ("pH = 7 bo‘lgan eritmaning muhiti qanday?", ["kislotali", "ishqoriy", "neytral", "kuchli kislotali"], 2),
]
H = "ABCD"
for i, (s, v, t) in enumerate(T, 1):
    vv = [Paragraph(f"<b>{H[j]})</b> {x}", var_s) for j, x in enumerate(v)]
    tb = Table([vv[:2], vv[2:]], colWidths=[87 * mm, 87 * mm])
    tb.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 1),
                            ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
    el.append(KeepTogether([Paragraph(f"{i}. {s}", savol_s), tb, Spacer(1, 2.5 * mm)]))

el += [PageBreak(), Paragraph("7. Javoblar", bolim)]
rows, r = [], []
for i, (_, _, t) in enumerate(T, 1):
    r.append(f"{i} – {H[t]}")
    if len(r) == 8:
        rows.append(r)
        r = []
kt = Table(rows, colWidths=[21.5 * mm] * 8)
kt.setStyle(TableStyle([("FONTNAME", (0, 0), (-1, -1), "DV"), ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                        ("GRID", (0, 0), (-1, -1), 0.4, CHIZIQ)]))
el += [kt, Spacer(1, 4 * mm),
       Paragraph("<b>Hisoblash savollari yechimi:</b>", savol_s),
       Paragraph("15. ω = 20 / 200 = 0,1 = 10%<br/>16. m = 300 · 0,05 = 15 g<br/>"
                 "17. C = 0,2 / 0,5 = 0,4 mol/l<br/>18. n = 40 / 40 = 1 mol → C = 1 mol/l<br/>"
                 "35. 2Na + 2H₂O → 2NaOH + H₂: 2 mol Na → 1 mol H₂ = 22,4 l<br/>"
                 "36. n(CaCO₃) = 10 / 100 = 0,1 mol → 0,1 · 22,4 = 2,24 l CO₂<br/>"
                 "37. n(Zn) = 6,5 / 65 = 0,1 mol → 0,1 mol H₂ = 0,2 g<br/>38. v₂/v₁ = 2¹ = 2", var_s),
       Spacer(1, 8 * mm),
       Paragraph("Har kuni 20 ta yangi test, mini-darslar va har yakshanba milliy sertifikat formatidagi test — "
                 "Telegram kanalimizda: <b>@kimyo_noldann</b>", savol_s)]

doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=15 * mm,
                        bottomMargin=15 * mm, title="Kimyo: asosiy formulalar va 40 ta test", author="@kimyo_noldann")
doc.build(el)
from collections import Counter
print(len(T), Counter(t for *_, t in T))
