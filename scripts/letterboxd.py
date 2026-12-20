"""Refresh the portfolio's six most recent public diary entries."""
from datetime import date
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

PROFILE = "https://letterboxd.com/deoxy777/"
OUTPUT = Path(__file__).resolve().parents[1] / "src" / "watches.json"


def recent_watches(xml):
    films = []
    for item in ET.fromstring(xml).findall("channel/item"):
        def field(name):
            return item.findtext("{https://letterboxd.com}" + name)

        watched = field("watchedDate")
        link = item.findtext("link", "")
        if not watched or not field("filmTitle") or not link.startswith(PROFILE + "film/"):
            continue
        poster = re.search(r'<img[^>]+src="(https://a\.ltrbxd\.com/[^"]+)"',
                           item.findtext("description", ""))
        rating = field("memberRating")
        films.append(dict(title=field("filmTitle"), year=field("filmYear"),
                          watched=date.fromisoformat(watched).isoformat(), link=link,
                          rating=float(rating) if rating else None,
                          poster=poster[1] if poster else None))
    if not films:
        raise ValueError("No diary entries found. Keeping the previous snapshot.")
    return sorted(films, key=lambda film: film["watched"], reverse=True)[:6]


if __name__ == "__main__":
    request = Request(PROFILE + "rss/", headers={"User-Agent": "JoelPortfolio/1.0"})
    with urlopen(request, timeout=20) as response:
        data = recent_watches(response.read())
    snapshot = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if not OUTPUT.exists() or OUTPUT.read_text(encoding="utf-8") != snapshot:
        OUTPUT.write_text(snapshot, encoding="utf-8", newline="\n")
