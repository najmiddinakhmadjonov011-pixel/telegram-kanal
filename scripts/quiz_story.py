#!/usr/bin/env python3
"""Nazariya quizlari uchun Instagram story rasmlari (1080×1920): savol + variantlar, "Javobi Telegramda".

Ishlatish: python3 scripts/quiz_story.py navbat/SANAT1031-nazariya-quiz.json chiqish.png
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from story import yasa


def quiz_story(fayl, chiqish):
    p = json.loads(Path(fayl).read_text(encoding="utf-8"))
    m = re.match(r"🧠\s*(?:Qiyin savol · )?(\d+)-dars:\s*(.*)", p["savol"], re.S)
    dars, savol = (m.group(1), m.group(2)) if m else ("", p["savol"])
    var = "\n".join(f"{'ABCD'[i]}) {v}" for i, v in enumerate(p["variantlar"]))
    belgi = f"QIYIN SAVOL · {dars}-DARS" if dars else "QIYIN SAVOL"
    yasa("story", belgi, savol, var, "", chiqish, zaxira=110)
    # footer ustida sariq yozuv: "Javobi Telegramda"
    from PIL import Image, ImageDraw
    from story import shrift, URGU, FON_YUQORI
    im = Image.open(chiqish).convert("RGB")
    d = ImageDraw.Draw(im)
    f = shrift(40, True)
    t = "JAVOBI TELEGRAM KANALDA"
    w = d.textlength(t, font=f) + 70
    y = im.height - 260 - 110
    d.rounded_rectangle([(im.width - w) / 2, y, (im.width + w) / 2, y + 80], radius=40, fill=URGU)
    d.text((im.width / 2, y + 40), t, font=f, fill=FON_YUQORI, anchor="mm")
    im.save(chiqish, optimize=True)
    return chiqish


if __name__ == "__main__":
    quiz_story(sys.argv[1], sys.argv[2])
