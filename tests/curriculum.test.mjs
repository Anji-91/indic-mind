import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { topics, paths, syllabus } from "../src/data/curriculum.ts";
import { stories, household, experiments } from "../src/data/lab.ts";
import { lessons } from "../src/data/wisdom.ts";

test("Each decision lab case offers distinct branches, a transfer check and working lesson links", () => {
  assert.deepEqual(new Set(stories.map(s=>s.path)),new Set(paths.map(p=>p.id)));
  assert.equal(new Set(stories.map(s=>s.slug)).size,stories.length);
  for(const s of stories){
    for(const options of [s.opening,s.final]){
      assert.equal(new Set(options.map(o=>o.action)).size,3);
      assert.equal(new Set(options.map(o=>o.response)).size,3);
      assert.ok(options.every(o=>o.action && o.response));
    }
    assert.ok(s.news && s.insight && s.prompt && s.check.answers[s.check.correct] && s.check.explanation);
    assert.ok(lessons.some(l=>l.slug===s.reading && l.views.length===2));
    assert.ok(s.lessons.some(slug=>syllabus.some(t=>t.slug===slug && t.topic===s.path)));
    for(const slug of s.lessons) assert.ok(syllabus.some(t=>t.slug===slug),slug);
    if(s.path!=="decisions") assert.equal(experiments[s.path].length,3);
  }
});

test("Household savings reflect both the salary gap and the six-month funding limit", () => {
  assert.deepEqual(household(25000),{monthly:20000,left:0,extraMonths:0});
  assert.deepEqual(household(30000),{monthly:15000,left:30000,extraMonths:0});
  assert.deepEqual(household(45000),{monthly:0,left:120000,extraMonths:2});
  assert.deepEqual(household(60000),{monthly:-15000,left:210000,extraMonths:4});
});
import { hallGain, parcelFlags, brier, cafePayoffs, backlog } from "../src/lib/experiments.ts";

test("Each path has art and lessons with resolvable cross-links and complete exercises", () => {
  assert.equal(new Set(topics.map(t=>t.slug)).size, topics.length);
  assert.equal(syllabus.length, 15);
  assert.deepEqual(new Set(syllabus.map(t=>t.topic)),new Set(paths.map(p=>p.id)));
  for(const path of paths) assert.ok(existsSync("public/art-v1/"+path.id+".webp"));
  for(const t of topics){
    assert.match(t.slug,/^[a-z-]+$/);
    assert.ok(topics.some(other=>other.slug===t.related && other.slug!==t.slug),t.slug);
    assert.equal(new Set(t.check.answers).size,3);
    assert.ok(t.check.answers[t.check.correct] && t.check.explanation && t.prompt);
    assert.ok(t.reading.length && t.reading.every(([label,href])=>label && new URL(href).protocol==="https:"));
    assert.equal(t.concepts.length,3);
  }
});

test("Examples match the decision threshold, posterior and binary Brier scores", () => {
  assert.equal(hallGain(50),3000);
  assert.ok(hallGain(33)<0 && hallGain(34)>0);
  assert.deepEqual(parcelFlags(10,10),{late:80,onTime:90,posterior:80/170});
  assert.equal(parcelFlags(50,10).posterior,400/450);
  assert.equal(parcelFlags(1,0).posterior,1);
  assert.equal(brier(75,1),0.0625);
  assert.equal(brier(75,0),0.5625);
  assert.equal(brier(0,1),1);
});

test("Discount costs affect each player separately and queue levels reflect all flows", () => {
  assert.deepEqual(cafePayoffs(0),[[[6,6],[2,8]],[[8,2],[4,4]]]);
  assert.deepEqual(cafePayoffs(3),[[[6,6],[2,5]],[[5,2],[1,1]]]);
  assert.deepEqual(backlog(50,15),{change:5,afterWeek:155});
  assert.deepEqual(backlog(46,4),{change:-2,afterWeek:106});
});
