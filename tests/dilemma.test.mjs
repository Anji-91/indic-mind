import test from "node:test";
import assert from "node:assert/strict";
import {dailySlug,indiaIndex,turns,dueForReview,parseSaved,viewToRecall} from "../src/lib/dilemma.ts";
import {lessons,thinkers} from "../src/data/wisdom.ts";
import {argumentsFor,lenses} from "../src/data/arguments.ts";

import {packs,practicePack} from "../src/lib/packs.ts";
import {rehearsals} from "../src/data/rehearsals.ts";

test("each trainer case has one unambiguous pair and a full conversation in three languages",()=>{
  assert.equal(new Set(packs.map(p=>p.id)).size,5);
  const slugs=packs.flatMap(p=>p.cases);
  assert.equal(new Set(slugs).size,10);
  assert.deepEqual(Object.keys(rehearsals).sort(),slugs.sort());
  for(const pack of packs){
    assert.ok(pack.name.length===3&&pack.name.every(Boolean));
    for(const slug of pack.cases){
      assert.ok(Object.hasOwn(turns,slug));
      assert.equal(practicePack(slug),pack);
      for(const lang of ["en","hi","hinglish"]){
        const lines=rehearsals[slug][lang];
        assert.equal(new Set(lines).size,5);
        assert.ok(lines.every(line=>line.trim().length>8),slug);
      }
    }
  }
  assert.equal(practicePack("__proto__"),undefined);
});

test("each dilemma has two different counterarguments and a sourced Indian lens",()=>{
  assert.deepEqual(Object.keys(argumentsFor).sort(),Object.keys(turns).sort());
  for(const [id,a,b] of Object.values(argumentsFor)){
    assert.ok(id>=0&&id<16&&thinkers[id].source.startsWith("https://"));
    assert.ok(lenses[id].includes("?")&&a.length>30&&b.length>30&&a!==b);
  }
});

test("every reading gets one round per 100 days",()=>{
  assert.equal(lessons.length,100);
  assert.deepEqual(new Set(Array.from({length:100},(_,i)=>dailySlug(i-34))),new Set(lessons.map(x=>x.slug)));
  for(const {slug,views} of lessons){
    const {choices,twist}=turns[slug];
    assert.equal(views.length,2);
    assert.equal(new Set(choices).size,2);
    assert.ok(choices.every(x=>x.trim())&&twist.trim().length>15,slug);
  }
  assert.equal(indiaIndex(Date.parse("2026-12-16T18:29:59Z")),-1);
  assert.equal(indiaIndex(Date.parse("2026-12-16T18:30:00Z")),0);
  assert.equal(dailySlug(0),"credit");
});
test("review both thinkers on separate days and ignore invalid choices",()=>{
  const r={slug:"credit",first:1,second:2,review:0,day:0};
  assert.deepEqual(parseSaved(JSON.stringify([null,r,{...r,slug:"__proto__"},{...r,first:4}])),[r]);
  assert.ok(!dueForReview(r,0)&&dueForReview(r,1));
  const next={...r,review:1,lastReview:1};
  assert.notEqual(viewToRecall(r),viewToRecall(next));
  assert.ok(!dueForReview(next,6)&&dueForReview(next,7));
  assert.ok(!dueForReview({...next,lastReview:10},10));
  assert.ok(!dueForReview({...next,review:2},25));
});
import hi from "../src/data/hi.json" with {type:"json"};
import hinglish from "../src/data/hinglish.json" with {type:"json"};
import {weeklySummary} from "../src/lib/summary.ts";
test("all three languages cover the same 100 dilemmas",()=>{
  for(const pack of [hi,hinglish]){
    assert.deepEqual(Object.keys(pack).sort(),Object.keys(turns).sort());
    for(const [slug,row] of Object.entries(pack)){
      assert.equal(row.length,5,slug);
      assert.notEqual(row[2],row[3]);
      for(const field of row){
        assert.ok(field.trim(),slug);
        assert.equal(/[\u0900-\u097F]/.test(field),pack===hi,slug+" "+field);
      }
    }
  }
});
test("weekly card includes today, last six dates and no future rounds",()=>{
  const rounds=[-7,-6,-1,-1,0,1].map(day=>({day,first:0,second:day===-1?1:0}));
  assert.deepEqual(weeklySummary(rounds,0),{played:4,changed:2,days:[1,0,0,0,0,2,1]});
});
