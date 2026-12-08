import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / "public" / "knowledge" / "indic-mind-starter.json"

def validate() -> int:
    pack = json.loads(PACK.read_text(encoding="utf-8"))
    required = {"pack_id", "schema_version", "status", "license", "questions"}
    missing = required - pack.keys()
    if missing:
        raise SystemExit(f"G0 failed: missing {sorted(missing)}")
    if len(pack["questions"]) != len(set(pack["questions"])):
        raise SystemExit("G1 failed: duplicate question identifiers")
    print(f"Validated {pack['pack_id']} · {len(pack['questions'])} question records")
    print("Note: development pack is not yet eligible for production promotion.")
    return 0

if __name__ == "__main__":
    import sys
    if len(sys.argv) != 2 or sys.argv[1] != "validate":
        raise SystemExit("Usage: python -m pipeline.indicmind.cli validate")
    raise SystemExit(validate())
