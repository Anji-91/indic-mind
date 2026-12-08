# Indic Mind data policy

The authored pack structure and editorial metadata in this repository are intended to be released under CC BY 4.0 once reviewed. Each source record must retain its own license, edition, attribution and redistribution status. Unverified or non-redistributable source text must not be copied into `public/`.

The current starter pack is development material. Its records are not a completed scholarly corpus and must pass the documented validation and human-review gates before production promotion.

## Historical translations in the Council

The Council includes the numbered passages from F. Max Müller's Dhammapada (Sacred Books of the East, vol. X, part I) and Charles Johnston's The Yoga Sutras of Patanjali. The catalogue lists both editions as public domain in the USA. The bundle preserves their historical wording, consolidates whitespace and identifies each passage by its printed number. [Dhammapada edition](https://www.gutenberg.org/ebooks/2017) · [Yoga Sutras edition](https://www.gutenberg.org/ebooks/2526)

The edition index records the SHA-256 of each plain-text download. To reproduce it, run `python -m pipeline.indicmind.import_passages pg2017.txt pg2526.txt` with the matching editions. The normal website build reads the checked-in index. The three additional editorial readings link to their sources and remain development summaries.

The technology decisions include original editorial paraphrases of material from the Steve Jobs Archive, Stanford University and NASA. The knowledge pack records the source of each historical claim. Practical exercises are written by Indic Mind. Each case links to the publication that documents the practitioner’s work.
