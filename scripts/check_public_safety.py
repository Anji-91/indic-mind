import re
from pathlib import Path

PUBLIC = Path(__file__).resolve().parents[1] / "public"
PRIVATE_MARKERS = ("C:\\Users\\", "/Users/", "sk-", "ghp_", "-----BEGIN")

def main() -> int:
    failures = []
    for path in PUBLIC.rglob("*"):
        if not path.is_file():
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for marker in PRIVATE_MARKERS:
            if marker in text:
                failures.append(f"{path}: contains blocked marker {marker!r}")
        if re.search(r"(?:password|secret|token)\s*[:=]\s*['\"]", text, re.IGNORECASE):
            failures.append(f"{path}: possible embedded secret-like assignment")
    if failures:
        print("Public safety check failed:")
        print("\n".join(failures))
        return 1
    print(f"Public safety check passed for {PUBLIC}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
