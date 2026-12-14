"""Refresh reachability for the approved catalog without downloading archives."""
import csv
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

MANIFEST = Path("project-library/manifests/SELECTED_ASSET_CATALOG.json")


def probe(item):
    result = dict(item)
    request = Request(item["url"], headers={"User-Agent": "Mozilla/5.0 AstralBreakCatalog/1.0"})
    try:
        # Only the public landing page headers are read.
        with urlopen(request, timeout=9) as response:
            result["http_recheck"] = response.status
            result["recheck_url"] = response.geturl()
    except HTTPError as error:
        result["http_recheck"] = error.code
        result["recheck_url"] = error.geturl()
    except (OSError, URLError, ValueError):
        result["http_recheck"] = "unreachable"
        result["recheck_url"] = item["url"]
    return result


if __name__ == "__main__":
    catalog = json.loads(MANIFEST.read_text())
    with ThreadPoolExecutor(max_workers=10) as pool:
        rows = list(pool.map(probe, catalog))
    for row in rows:
        row["rechecked_utc"] = datetime.now(timezone.utc).date().isoformat()
    MANIFEST.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n")
    with MANIFEST.with_suffix(".csv").open("w", newline="") as output:
        writer = csv.DictWriter(output, lineterminator="\n", fieldnames=list(dict.fromkeys(k for row in rows for k in row)))
        writer.writeheader()
        writer.writerows(rows)
    print(f"Checked {len(rows)} approved URLs; license evidence retained separately")
