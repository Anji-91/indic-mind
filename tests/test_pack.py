import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class StarterPackTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pack = json.loads((ROOT / "public/knowledge/indic-mind-starter.json").read_text(encoding="utf-8"))

    def test_required_top_level_fields(self):
        self.assertTrue({"pack_id", "schema_version", "status", "sources", "claims", "questions"} <= self.pack.keys())

    def test_identifiers_are_unique(self):
        for key in ("questions",):
            self.assertEqual(len(self.pack[key]), len(set(self.pack[key])))
        for key, identifier in (("sources", "source_id"), ("claims", "claim_id")):
            ids = [item[identifier] for item in self.pack[key]]
            self.assertEqual(len(ids), len(set(ids)))

    def test_claims_reference_known_sources(self):
        source_ids = {source["source_id"] for source in self.pack["sources"]}
        for claim in self.pack["claims"]:
            self.assertTrue(set(claim["source_ids"]) <= source_ids)

    def test_non_redistributable_sources_do_not_include_text(self):
        for source in self.pack["sources"]:
            if not source["redistribute"]:
                self.assertNotIn("text", source)


if __name__ == "__main__":
    unittest.main()
