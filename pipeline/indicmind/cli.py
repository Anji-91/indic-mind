import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / "public" / "knowledge" / "indic-mind-starter.json"

def validate() -> int:
    pack = json.loads(PACK.read_text(encoding="utf-8"))
    required = {"pack_id", "schema_version", "status", "sources", "claims", "questions"}
    missing = required - pack.keys()
    if missing:
        raise SystemExit(f"G0 failed: missing {sorted(missing)}")
    if len(pack["questions"]) != len(set(pack["questions"])):
        raise SystemExit("G1 failed: duplicate question identifiers")
    source_ids = [source["source_id"] for source in pack["sources"]]
    claim_ids = [claim["claim_id"] for claim in pack["claims"]]
    if len(source_ids) != len(set(source_ids)) or len(claim_ids) != len(set(claim_ids)):
        raise SystemExit("G1 failed: duplicate source or claim identifiers")
    missing_sources = {source_id for claim in pack["claims"] for source_id in claim["source_ids"] if source_id not in source_ids}
    if missing_sources:
        raise SystemExit(f"G2 failed: claims reference missing sources {sorted(missing_sources)}")
    print(f"Validated {pack['pack_id']} · {len(pack['sources'])} sources · {len(pack['claims'])} claims")
    print("Note: development pack is not yet eligible for production promotion.")
    return 0

if __name__ == "__main__":
    import sys
    if len(sys.argv) != 2 or sys.argv[1] != "validate":
        raise SystemExit("Usage: python -m pipeline.indicmind.cli validate")
    raise SystemExit(validate())
