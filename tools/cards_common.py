"""Shared helpers for the card tools. Prices come from tcgcsv.com, a free public
mirror of TCGplayer's catalogue and market prices (no key, no sign-in)."""
import json, pathlib, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOLDINGS = ROOT / "data" / "holdings.json"
HISTORY = ROOT / "data" / "price-history.json"
CARDS_JS = ROOT / "js" / "cards.js"
BASE = "https://tcgcsv.com/tcgplayer"
# TCGplayer category ids for the games in the binder.
CATEGORIES = {89: "Riftbound", 3: "Pokemon", 2: "YuGiOh"}

def get(path):
    req = urllib.request.Request(f"{BASE}/{path}", headers={"User-Agent": "cards-refresh/1.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)["results"]
        except Exception:
            if attempt == 2:
                raise
            time.sleep(5)
