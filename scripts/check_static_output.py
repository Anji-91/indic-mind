from pathlib import Path
import sys
import json

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("out")
EXPECTED = ("index.html", "explore/index.html", "library/index.html", "council/index.html", "arena/index.html", "life/index.html", "reflect/index.html")

def main() -> int:
    cases = json.loads((Path(__file__).resolve().parents[1] / "src/data/technology-decisions.json").read_text(encoding="utf-8"))
    case_pages = tuple(f"decisions/{item['slug']}/index.html" for item in cases)
    missing = [path for path in EXPECTED + case_pages if not (ROOT / path).is_file()]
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
