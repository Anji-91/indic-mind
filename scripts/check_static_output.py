from pathlib import Path
import sys
import json

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".next/server/app")
EXPECTED = ("groups", "challenge", "profile", "stories", "explore", "library", "council", "arena", "dilemma", "life", "reflect", "workbook", "daily", "paths", "owner", "philosophers")


def main() -> int:
    cases = json.loads((Path(__file__).resolve().parents[1] / "src/data/technology-decisions.json").read_text(encoding="utf-8"))
    routes = list(EXPECTED) + [f"decisions/{item['slug']}" for item in cases]
    pages = ["index.html", "learn.html", "lab.html", "community.html", *(f"{route}.html" for route in routes)]
    pages.extend(f"lab/{slug}.html" for slug in ("the-offer", "late-night", "the-leaderboard"))
    if len(list((ROOT / "learn").glob("*.html"))) < 15:
        print("Static output check failed: expected all 15 course lessons")
        return 1
    missing = [path for path in pages if not (ROOT / path).is_file()]
    if missing:
        print(f"Static output check failed in {ROOT}: missing {missing}")
        return 1
    html_files = list(ROOT.rglob("*.html"))
    if not html_files:
        print(f"Static output check failed in {ROOT}: no HTML files found")
        return 1
    print(f"Static output check passed: {len(html_files)} HTML files in {ROOT}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
