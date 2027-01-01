#!/usr/bin/env python3
"""@kimyo_noldann uchun keyingi bo'sh uyachani topadi (kuniga ≤ 3 post, orasida ≥ 2 soat).

Ishlatish: python3 scripts/bosh_uyacha.py [BOSHLANISH_SANA]   ->  2026-12-22T1600
Uyachalar: 16:00, 20:00, 10:30 (08:00 yangilik/so'rovnoma uchun band qilinadi, olinmaydi).
"""
import datetime as dt
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TZ = dt.timezone(dt.timedelta(hours=5))
UYACHALAR = ["1600", "2000", "1030"]
KANAL = "@kimyo_noldann"


def band_vaqtlar():
    v = {}
    for papka in ("navbat", "yuborilgan"):
        for f in (ROOT / papka).glob("*.json"):
            p = json.loads(f.read_text(encoding="utf-8"))
            if p.get("tasdiq") == "rad" or KANAL not in p.get("kanallar", [KANAL]):
                continue
            t = dt.datetime.fromisoformat(p["vaqt"]).astimezone(TZ)
            v.setdefault(t.date(), []).append(t)
    return v


def topish(boshlanish):
    band = band_vaqtlar()
    hozir = dt.datetime.now(TZ)
    kun = boshlanish
    for _ in range(60):
        bor = band.get(kun, [])
        if len(bor) < 3:
            for u in UYACHALAR:
                t = dt.datetime(kun.year, kun.month, kun.day, int(u[:2]), int(u[2:]), tzinfo=TZ)
                if t <= hozir + dt.timedelta(hours=1):
                    continue
                if kun.weekday() == 6 and u == "2000":
                    continue  # yakshanba 19:00 reyting e'loni, 20:00 haftalik test
                if all(abs((t - b).total_seconds()) >= 7200 for b in bor):
                    return t
        kun += dt.timedelta(days=1)
    raise SystemExit("bo'sh uyacha topilmadi")


if __name__ == "__main__":
    b = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else dt.datetime.now(TZ).date()
    print(topish(b).strftime("%Y-%m-%dT%H%M"))
