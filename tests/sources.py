"""Offline regression for the user-selected GitHub routes. No API calls."""
import csv,json,re,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]/".agents/skills/astral-game-engine"
refs=root/"references"
with (refs/"source-catalog.csv").open(encoding="utf-8-sig",newline="") as stream:
    rows=list(csv.DictReader(stream))
assert len(rows)==len({r["url"].lower().rstrip("/") for r in rows})
selection=json.loads(subprocess.check_output([sys.executable,str(root/"scripts/source_lookup.py"),"--route","astral-05","--limit","16"]))["candidates"]
pins=re.findall(r"\((https://github.com/[^/]+/[^/]+)/blob/([a-f0-9]{40})/[^)]+\)",(refs/"astral-05.md").read_text())
assert len(selection)==len(pins)==16
for row,(url,rev) in zip(selection,pins):
    assert row["url"]==url and row["exclude"] and rev, (row["name"], url)
    if row["reference"]=="astral-05.md":
        assert sum(r["source_id"]==row["source_id"] for r in rows)==1,row["name"]
print(f'PASS {len(rows)} unique URLs and {len(selection)} pinned project sources')
