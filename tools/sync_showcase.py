#!/usr/bin/env python3
"""Rebuild data/holdings.json (which cards, how many) from the public Collectr
Showcase page. No sign-in: the page shows the starred, publicly visible portfolio,
30 products per load, so every sort order is fetched and the results are combined.
If the combined list does not add up to the totals the page reports, nothing is
written and the previous holdings stay in place."""
import json, re, sys, time, urllib.request
from cards_common import HOLDINGS

HANDLE = "@0i8w15"            # Collectr > Settings > Portfolio Sharing
PORTFOLIO = "Trading"         # must be the starred portfolio, set publicly visible
URL = "https://app.getcollectr.com/showcase/profile/%40" + HANDLE.lstrip("@")
SORTS = ["price", "productName", "cardNumber", "dateAdded", "priceChange", "percentChange", "trendingToday"]

def page(query):
    req = urllib.request.Request(URL + query, headers={"User-Agent": "Mozilla/5.0 (cards-sync)"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read().decode("utf-8", "replace").replace('\\"', '"')
        except Exception:
            if attempt == 2:
                raise
            time.sleep(5)

found, expected = {}, None
for sort in SORTS:
    for order in ("DESC", "ASC"):
        s = page(f"?sortType={sort}&sortOrder={order}")
        m = re.search(r'"collections":\[\{"id":"[^"]+","name":"([^"]*)","default":true', s)
        if not m or m.group(1) != PORTFOLIO:
            sys.exit(f"showcase is not showing the '{PORTFOLIO}' portfolio (got {m.group(1) if m else 'nothing'}); holdings not changed")
        t = re.search(r'"total_cards":"(\d+)","total_sealed":"(\d+)","total_graded":"(\d+)"', s)
        expected = sum(map(int, t.groups()))
        for raw in re.findall(r'\{"product_id":"\d+".*?"web_slug_category":"\d+"\}', s):
            p = json.loads(raw)
            key = (p["product_id"], p["product_sub_type"], p["card_condition"], p["grade_id"])
            found[key] = p
        time.sleep(1)
    if sum(int(p["quantity"]) for p in found.values()) == expected:
        break

got = sum(int(p["quantity"]) for p in found.values())
if got != expected:
    sys.exit(f"could only read {got} of {expected} items from the public page; holdings not changed")

COND = {"NM": "Near Mint", "LP": "Lightly Played", "MP": "Moderately Played", "HP": "Heavily Played", "DM": "Damaged"}
out = [dict(id=int(p["product_id"]), name=p["product_name"].strip(), category=int(p["web_slug_category"]),
            group=int(p["catalog_group_id"]), set=p["catalog_group"], finish=p["product_sub_type"],
            condition=COND.get(p["card_condition"], p["card_condition"]), qty=int(p["quantity"]))
       for p in found.values()]
out.sort(key=lambda h: (h["set"], h["name"], h["id"]))
HOLDINGS.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(f"{len(out)} products, {got} items in '{PORTFOLIO}'")
