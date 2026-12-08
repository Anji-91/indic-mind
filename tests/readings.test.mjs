import assert from "node:assert/strict";
import test from "node:test";
import { angles, searchReadings, passageCount } from "../src/lib/readings.ts";
import editions from "../src/data/passages.json" with { type: "json" };
import decisions from "../src/data/technology-decisions.json" with { type: "json" };

test("every translated passage is retrievable by its edition and address", () => {
  assert.equal(passageCount, 609);
  for (const book of editions) {
    for (const { address, text } of book.passages) {
      const citation = book.title + " " + address;
      const [hit] = searchReadings(citation).results;
      assert.equal(hit.citation, citation);
      assert.equal(hit.text, text);
    }
  }
});

test("a mixed situation brings competing concerns into the first pair", () => {
  const readings = searchReadings("My manager took credit for my work. Should I speak up?").results;
  assert.deepEqual(new Set(readings.slice(0, 2).map(r => r.citation)), new Set(["Bhagavad Gītā 2.47", "Majjhima Nikāya 58"]));
  assert.equal(new Set(readings.map(r => r.citation)).size, readings.length);
});

test("matching can reach a passage outside every guided pair", () => {
  assert.ok(searchReadings("roofed house").results.some(r => r.citation === "Dhammapada 13"));
});

test("technology questions bring the relevant person's documented work into the first result", () => {
  for (const item of decisions) {
    const answer = searchReadings(item.question);
    assert.equal(answer.results[0].citation, item.citation);
    assert.equal(answer.results[0].url, item.url);
    assert.equal(answer.results[0].kind, "Editorial reading");
  }
  assert.equal(searchReadings("What would Steve Jobs say about learning design?").angles[0].label, "Learning across disciplines");
  assert.equal(searchReadings("Should we add AI to our product?").angles[0].label, "Choosing a product feature");
  assert.equal(searchReadings("What can I learn from Margaret Hamilton?").angles[0].label, "Deciding when software is ready");
  assert.ok(searchReadings("Where can I find jobs?").angles.every(angle => !decisions.some(item => item.label === angle.label)));
});

test("uncovered input abstains and a reader can choose an angle", () => {
  for (const q of ["", "How do I reset my router?", "What should I do?"]) assert.deepEqual(searchReadings(q).results, []);
  for (const angle of angles) {
    const answer = searchReadings("qzx", angle.label);
    assert.deepEqual(answer.results.map(r => r.citation), angle.references);
    assert.ok(answer.results.every(r => r.url.startsWith("https://")));
  }
});
