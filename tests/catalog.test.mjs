import test from "node:test";
import assert from "node:assert/strict";
import { thinkers,lessons,profile,lesson } from "../src/data/wisdom.ts";
import { practice } from "../src/data/practice.ts";
import editions from "../src/data/passages.json" with {type:"json"};

test("all fifty thinkers have sources, distinct pages and linked dilemmas",()=>{
  assert.equal(thinkers.length,50);
  assert.equal(new Set(thinkers.map((_,i)=>profile(i))).size,50);
  thinkers.forEach((person,i)=>{
    assert.equal(new URL(person.source).protocol,"https:");
    assert.ok(person.idea && person.argument && person.tension && person.reference);
    assert.ok(lessons.some(item=>item.views.some(([id])=>id===i)),person.slug);
  });
});

test("all hundred dilemmas pair two distinct thinkers and have a path",()=>{
  assert.equal(lessons.length,100);
  assert.equal(new Set(lessons.map((_,i)=>lesson(i))).size,100);
  assert.equal(new Set(lessons.map(p=>p.title)).size,100);
  for (const item of lessons){
    assert.match(item.slug,/^[a-z-]+$/);
    assert.ok(["Work","Identity","Attention","Relationships","Fairness"].includes(item.topic));
    assert.equal(item.views.length,2);
    assert.notEqual(item.views[0][0],item.views[1][0]);
    for(const [id,reading] of item.views) assert.ok(thinkers[id] && reading.length>30,item.slug);
    assert.ok(item.prompt && item.scene);
  }
});

test("opening exercises retain valid citations",()=>{
  const passages=editions.find(b=>b.title==="Dhammapada").passages;
  assert.equal(new Set(practice.map(([id])=>id)).size,28);
  practice.forEach(([id])=>assert.ok(passages.some(p=>p.address===String(id))));
});
