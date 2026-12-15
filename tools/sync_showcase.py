#!/usr/bin/env python3
"""Rebuild data/holdings.json from the public Collectr Showcase page (no sign-in).
A signed-out visitor gets 30 products per page load, so this reads the 30 most
valuable products of the public portfolio, plus the portfolio's own totals.
If the page does not show the expected portfolio, nothing is written."""
import json, re, sys, time, urllib.request
from cards_common import HOLDINGS

HANDLE = "@0i8w15"        # Collectr > Settings > Portfolio Sharing
PORTFOLIO = "Main"        # must be set "publicly visible" in Collectr
URL = "https://app.getcollectr.com/showcase/profile/%40" + HANDLE.lstrip("@") + "?sortType=price&sortOrder=DESC"

def parse(s):
    s = s.replace('\\"', '"')
    names = re.findall(r'"name":"([^"]*)","default":(?:true|false)', s)
    t = re.search(r'"total_cards":"(\d+)","total_sealed":"(\d+)","total_graded":"(\d+)"', s)
    v = re.search(r'"portfolio_value":\[\{"price":"([\d.]+)"', s)
    prods = [json.loads(raw) for raw in re.findall(r'\{"product_id":"\d+".*?"web_slug_category":"\d+"\}', s)]
    return names, t, v, prods

def main():
    if len(sys.argv) > 1:               # test against a saved copy of the page
        s = open(sys.argv[1]).read()
    else:
        req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (cards-sync)"})
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    s = r.read().decode("utf-8", "replace"); break
            except Exception:
                if attempt == 2: raise
                time.sleep(5)
    names, t, v, prods = parse(s)
    if PORTFOLIO not in names or not t or not v or not prods:
        sys.exit(f"showcase is not showing the '{PORTFOLIO}' portfolio (found: {names or 'nothing'}); holdings not changed")
    COND = {"NM": "Near Mint", "LP": "Lightly Played", "MP": "Moderately Played", "HP": "Heavily Played", "DM": "Damaged"}
    top = [dict(id=int(p["product_id"]), name=p["product_name"].strip(), category=int(p["web_slug_category"]),
                group=int(p["catalog_group_id"]), set=p["catalog_group"], game=p.get("catalog_category_name", ""),
                finish=p["product_sub_type"], condition=COND.get(p["card_condition"], p["card_condition"]),
                qty=int(p["quantity"]), card=bool(p.get("is_card", True)), collectr_price=float(p["market_price"]))
           for p in prods]
    out = dict(portfolio=dict(name=PORTFOLIO, cards=int(t.group(1)), sealed=int(t.group(2)), graded=int(t.group(3)),
                              value=round(float(v.group(1)), 2)), top=top)
    HOLDINGS.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(top)} products read; portfolio has {out['portfolio']['cards']} cards worth ${out['portfolio']['value']:,.2f}")

main()
