// Run after npm run build. Sizes estimate a cold load in a modern browser.
// Gzip each asset separately. Exclude legacy scripts and on-demand chunks.
import {readFileSync,statSync} from "node:fs";
import {gzipSync} from "node:zlib";
import assert from "node:assert/strict";
const budgets={index:165000,dilemma:185000,daily:193000,workbook:160000,owner:165000,
  groups:185000,challenge:185000,profile:185000,stories:180000,
  "wisdom/credit":165000,"philosophers/buddha":165000,paths:180000,council:215000,
  learn:175000,"learn/decision-theory":175000,community:180000,
  lab:175000,"lab/the-offer":175000,"lab/the-leaderboard":175000,"lab/late-night":175000};
const gzip=content=>gzipSync(content).length;
for(const [name,budget] of Object.entries(budgets)){
  const html=readFileSync(".next/server/app/"+name+".html","utf8");
  const files=new Set([...html.matchAll(/(?:src|href)="\/_next\/(static\/[^"]+\.(?:css|js))"/g)]
    .map(match=>decodeURIComponent(match[1])).filter(file=>!file.includes("polyfills")));
  assert.ok(files.size>1,"No initial assets found for "+name);
  const scriptsAndStyles=[...files].reduce((size,file)=>size+gzip(readFileSync(".next/"+file)),0);
  const total=gzip(html)+scriptsAndStyles;
  console.log(name,total,"bytes including",scriptsAndStyles,"bytes of JS and CSS");
  assert.ok(total<=budget,name+" exceeds "+budget+" bytes");
  if(name==="dilemma")assert.match(html,/id="opening-scene"/);
  if(name==="community")assert.match(html,/id="room-scene"/);
}
const mobile=["hills-800",...[0,1,2,3].map(i=>"portrait"+i+"-360")];
const bytes=mobile.reduce((sum,name)=>sum+statSync("public/art-v1/"+name+".webp").size,0);
console.log("390 CSS px at 2x, all five WebP images",bytes,"bytes");
assert.ok(bytes<=190000);
const covers=["decisions","humans","systems"].reduce((sum,id)=>sum+statSync("public/art-v1/"+id+".webp").size,0);
console.log("Three learning path covers",covers,"bytes");
assert.ok(covers<=300000);
