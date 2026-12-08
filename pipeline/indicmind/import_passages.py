"""Build the local reading index from the two catalogued plain-text editions."""

import argparse
import hashlib
import json
import re
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[2] / "src/data/passages.json"
EDITIONS = (
    ("2017", "Dhammapada", "F. Max Müller", "f2d09ebf28af0bf87ae7be7635d485b142e6526cb2cc164ba01c74586ff547bb"),
    ("2526", "Yoga Sūtras", "Charles Johnston", "8993f37c71c83095c46f3355aa4c9350838b1043edf443f9653f48cd157e88f5"),
)


def read_edition(path, edition):
    book, title, translator, checksum = edition
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != checksum:
        raise ValueError(f"Unexpected edition for {title}. Check the transcription before updating.")
    body = raw.decode("utf-8-sig").replace("\r\n", "\n").split("*** END OF")[0]
    chapters = re.split(r"^BOOK [IV]+\s*$", body, flags=re.M)[1:] if book == "2526" else [body]
    expected = [51, 55, 55, 34] if book == "2526" else [423]
    if len(chapters) != len(expected):
        raise ValueError(f"Unexpected section count in {title}")
    passages = []
    for chapter, (section, count) in enumerate(zip(chapters, expected), 1):
        # This edition groups several adjacent Dhammapada verses and omits the
        # period after two Yoga aphorism numbers. Commentary is unnumbered.
        numbers = []
        for match in re.finditer(r"^(\d+(?:, \d+)*)\.? +(.+?)(?=\n\s*\n|\Z)", section, re.M | re.S):
            group = [int(n) for n in match[1].split(", ")]
            address = "–".join(map(str, group))
            if book == "2526":
                address = f"{chapter}.{address}"
            passages.append({"address": address, "text": " ".join(match[2].split())})
            numbers.extend(group)
        if numbers != list(range(1, count + 1)):
            raise ValueError(f"Unexpected numbering in {title}, section {chapter}")
    return {"title": title, "translator": translator, "url": f"https://www.gutenberg.org/ebooks/{book}",
            "license": "Public domain in the USA", "sha256": checksum, "passages": passages}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dhammapada", type=Path)
    parser.add_argument("yoga_sutras", type=Path)
    args = parser.parse_args()
    books = [read_edition(path, edition) for path, edition in zip((args.dhammapada, args.yoga_sutras), EDITIONS)]
    OUTPUT.write_text(json.dumps(books, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
