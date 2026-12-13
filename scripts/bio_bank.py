"""Najmiddin botga yuborgan biologiya sertifikat testlaridan savollar banki yasaydi.

    python3 scripts/bio_bank.py

kanal/yuklangan/ dagi PDF/DOCX fayllar matnini oladi (DOCX — soffice bilan PDF ga), har bir faylni
"N." bilan boshlanadigan savollarga ajratadi va kitob/bio-sertifikat-bank.json ga yozadi.
Bankda kalit yo'q: savolni postga olishdan oldin uni yechib, javobni tekshirish kerak.
Qayta ishga tushirilsa, "ishlatilgan" va "javob" maydonlari saqlanib qoladi.
Skaner qilingan (matnsiz) fayllar o'tkazib yuboriladi.
"""
import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAPKA = ROOT / "kanal" / "yuklangan"
BANK = ROOT / "kitob" / "bio-sertifikat-bank.json"
TASHLA = {"638"}  # DTM 2020 (120 bet, skaner sifati past)
IMZO = re.compile(r"@\w+(,\s*@\w+)*\.?")
RASM = re.compile(r"rasm|jadval|sxema|grafik|tasvir", re.I)


def _pdf(yol, rejim):
    a = ["pdftotext"] + (["-layout"] if rejim == "layout" else []) + [str(yol), "-"]
    return subprocess.run(a, check=True, capture_output=True, text=True).stdout


def matn(fayl: Path):
    """Ikki usulda o'qiydi (-layout va oddiy, ikki ustunli sahifalar uchun), ko'proq savol bergani olinadi."""
    with tempfile.TemporaryDirectory() as t:
        yol = fayl
        if fayl.suffix.lower() == ".docx":
            subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", t, str(fayl)],
                           check=True, capture_output=True)
            yol = Path(t) / (fayl.stem + ".pdf")
        variantlar = [_pdf(yol, r) for r in ("layout", "oddiy")]
    return max(variantlar, key=lambda x: len(ajrat(x)))


def ajrat(t: str):
    """Ketma-ket raqamlangan savollar: 1., 2., 3. ... (orada boshqa raqamli ro'yxatlar bo'lishi mumkin)."""
    qatorlar = [IMZO.sub("", q).rstrip() for q in t.splitlines()]
    savollar, joriy, kutilgan = [], None, 1
    for q in qatorlar:
        m = re.match(r"^\s*(\d{1,2})\s*\.\s*(.*)", q)
        if m and int(m.group(1)) == kutilgan:
            if joriy:
                savollar.append(joriy)
            joriy = {"raqam": kutilgan, "qatorlar": [m.group(2)]}
            kutilgan += 1
        elif joriy is not None:
            joriy["qatorlar"].append(q)
    if joriy:
        savollar.append(joriy)
    return savollar


def main():
    eski = {}
    if BANK.exists():
        for s in json.loads(BANK.read_text(encoding="utf-8"))["savollar"]:
            eski[s["id"]] = s
    hammasi, korilgan = [], set()
    for f in sorted(PAPKA.iterdir()):
        kod = f.name.split("-", 1)[0]
        nom = f.name.split("-", 1)[1]
        if kod in TASHLA or nom in korilgan or f.suffix.lower() not in (".pdf", ".docx"):
            continue
        korilgan.add(nom)
        t = matn(f)
        if len(t.strip()) < 500:
            print(f"o'tkazildi (matn yo'q, skaner): {f.name}")
            continue
        ss = ajrat(t)
        for s in ss:
            m = "\n".join(s["qatorlar"]).strip()
            m = re.sub(r"\n{3,}", "\n\n", m)
            sid = f"{kod}-{s['raqam']:02d}"
            yozuv = {
                "id": sid, "fayl": f"kanal/yuklangan/{f.name}", "raqam": s["raqam"], "matn": m,
                "rasmli": bool(RASM.search(m.split("\n")[0] + " " + m[:200])),
                "yopiq": bool(re.search(r"(^|\s)A\s*\)", m)) and bool(re.search(r"(^|\s)D\s*\)", m)),
                "javob": eski.get(sid, {}).get("javob"),
                "ishlatilgan": eski.get(sid, {}).get("ishlatilgan"),
            }
            hammasi.append(yozuv)
        print(f"{f.name}: {len(ss)} ta savol")
    BANK.parent.mkdir(exist_ok=True)
    BANK.write_text(json.dumps({
        "izoh": "Biologiya sertifikat savollari banki (Najmiddin botga yuborgan fayllardan). Kalit yo'q: "
                "postga olishdan oldin yech va tekshir, keyin 'javob' (masalan \"C\") va 'ishlatilgan' "
                "(post fayli nomi) ni to'ldir. rasmli=true savollarda rasm/jadval bor — matnning o'zi yetmaydi.",
        "savollar": hammasi}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Jami: {len(hammasi)} ta savol -> {BANK.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
