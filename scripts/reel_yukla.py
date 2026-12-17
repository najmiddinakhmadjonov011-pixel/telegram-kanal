#!/usr/bin/env python3
"""navbat/ dagi "fayl_url" li video postlarning faylini (Instagram reel) darhol yuklab oladi.

Instagram CDN havolalari 2-3 kunda eskiradi, post esa bir necha kundan keyin chiqishi mumkin.
.github/workflows/reel-yukla.yml navbat/ ga push bo'lganda shu skriptni ishlatib, faylni commit qiladi.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import korik  # noqa: E402

xato = 0
for f in sorted((ROOT / "navbat").glob("*.json")):
    p = json.loads(f.read_text(encoding="utf-8"))
    if p.get("tur") != "video":
        continue
    try:
        if korik.fayl_yukla(ROOT, p):
            print(f"Yuklandi: {p['fayl']} ({(ROOT / p['fayl']).stat().st_size // 1024} KB)")
    except Exception as e:
        xato += 1
        print(f"XATO {f.name}: {e}")
sys.exit(1 if xato else 0)
