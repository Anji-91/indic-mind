import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {openStore,pilot} from "../src/lib/pilot.ts";

async function harness(t){
  const db=await openStore(process.env.PILOT_TEST_DATABASE_URL,":memory:");
  t.after(()=>db.close());
  const admin=randomUUID();
  let now=Date.parse("2026-12-17T18:29:59Z");
  const handle=pilot({secret:randomUUID(),admin,clock:()=>now,store:async()=>db});
  const origin="https://example.test";
  function send(body,auth=false,from=origin){
    return handle(new Request(origin+"/api/pilot/",{method:"POST",
      headers:{"Content-Type":"application/json",Origin:from,...(auth?{Authorization:"Bearer "+admin}:{})},
      body:JSON.stringify(body)
    }),"127.0.0.1");
  }
  const report=async()=> (await send({kind:"report"},true)).json();
  return {db,send,report,advance:days=>now+=days*86400000};
}

test("India midnight, repeat reads, consecutive and lapsed readers",async t=>{
  const {send,report,advance}=await harness(t);
  const visit={kind:"visit",workbook:true,id:randomUUID()};
  await Promise.all([send(visit),send(visit),send({...visit,workbook:false})]);
  assert.deepEqual((await report()).days[0],{day:"2026-12-17",finished:0,revisited:null,repeated:null,readers:1,returning:0,consecutive:0,previews:1,interest:0});
  advance(2/86400);
  await send({...visit,workbook:false});
  await send({...visit,id:randomUUID()});
  assert.deepEqual((await report()).days[0],{day:"2026-12-18",finished:0,revisited:null,repeated:null,readers:2,returning:1,consecutive:1,previews:1,interest:0});
  advance(3);
  await send(visit);
  assert.equal((await report()).days[0].consecutive,0);
  assert.equal((await report()).days[0].returning,1);
  advance(90);
  await send(visit);
  assert.equal((await report()).days[0].returning,0);
});

test("workbook voting is closed and old votes expire independently of visits",async t=>{
  const {send,report,advance,db}=await harness(t);
  const vote={kind:"interest",id:randomUUID()};
  const date=(await report()).days[0].day;
  await db.query("INSERT INTO im_interest(vote,day) VALUES(?,?)",["historical",date]);
  assert.equal((await send(vote)).status,410);
  advance(1);
  assert.equal((await send(vote)).status,410);
  const r=await report();
  assert.equal(r.interest90,1);
  assert.equal(r.days[0].interest,0);
  assert.equal(r.days[1].interest,1);
  assert.equal(r.days[1].readers,0);
  assert.ok(!JSON.stringify(await db.query("SELECT * FROM im_interest")).includes(vote.id));
  advance(90);
  assert.equal((await report()).interest90,0);
});

test("feedback access, deletion, spam limits and strict event fields",async t=>{
  const {send,report}=await harness(t);
  const note={kind:"feedback",category:"Bug",message:"<b>Example</b>",id:randomUUID()};
  assert.equal((await send({kind:"report"})).status,401);
  assert.equal((await send(note,false,"https://other.test")).status,403);
  assert.equal((await send({...note,message:" ".repeat(5)})).status,400);
  assert.equal((await send({...note,message:"a".repeat(9000)})).status,413);
  assert.equal((await send({kind:"visit",id:randomUUID(),workbook:false,question:"private"})).status,400);
  await send(note);await send(note);
  assert.equal((await report()).feedback[0].message,note.message);
  assert.equal((await report()).feedback90,1);
  assert.equal((await send({kind:"delete",id:note.id})).status,401);
  await send({kind:"delete",id:note.id},true);
  assert.equal((await report()).feedback90,0);
  for(let i=0;i<10;i++)await send({...note,id:randomUUID()});
  assert.equal((await send(note)).status,429);
});

test("finishers are unique, with exact next-day site and repeat completion counts",async t=>{
  const {send,report,advance,db}=await harness(t);
  const a=randomUUID(),b=randomUUID(),c=randomUUID();
  const finish=id=>send({kind:"complete",id});
  const visit=id=>send({kind:"visit",id,workbook:true});
  assert.equal((await send({kind:"complete",id:a,choice:1})).status,400);
  await Promise.all([visit(a),finish(a),finish(a),finish(b),finish(c)]);
  const [today]=(await report()).days;
  assert.equal(today.finished,3);
  assert.equal(today.readers,3);
  assert.equal(today.previews,1);
  assert.equal(today.revisited,null);
  assert.ok(!JSON.stringify(await db.query("SELECT * FROM im_completions")).includes(a));
  advance(2/86400);
  await visit(a);await finish(b);await finish(b);await finish(randomUUID());
  const [,yesterday]=(await report()).days;
  assert.equal(yesterday.revisited,2);
  assert.equal(yesterday.repeated,1);
  assert.equal(yesterday.interest,0);
  advance(1);
  await finish(c);
  assert.deepEqual((await report()).days[2],yesterday);
  advance(90);
  await report();
  assert.equal((await db.query("SELECT * FROM im_completions")).length,0);
});
import {sourceFor} from "../src/lib/campaign.ts";
test("attribution uses recognised campaign tags and no private invite IDs",()=>{
  assert.equal(sourceFor("/groups/","","#secret"),"group");
  assert.equal(sourceFor("/challenge/","?src=private-name","#abc"),"friend");
  assert.equal(sourceFor("/","?utm_source=Club05",""),"club05");
  assert.equal(sourceFor("/","?src=club0019",""),"direct");
});
test("growth report counts unique finishers, region, first source, mature returns and expiry",async t=>{
  const {send,report,advance}=await harness(t);
  const player={kind:"complete",id:randomUUID(),source:"club01",region:"in"};
  const late={...player,id:randomUUID(),region:"unknown",source:"card"};
  assert.equal((await send({...player,source:"personal-name"})).status,400);
  assert.equal((await send({...player,region:"Delhi"})).status,400);
  for(const e of [player,player,late])assert.equal((await send(e)).status,200);
  assert.equal((await report()).reach.all.repeat,0);
  advance(7);
  await send({...player,source:"linkedin",region:"unknown"});
  assert.equal((await report()).reach.all.eligible,0);
  advance(1);
  await send(late);
  const {reach}=await report();
  assert.deepEqual(reach.all,{visitors:2,players:2,repeat:2,week:2,eligible:2,returned:1});
  assert.deepEqual(reach.india,{visitors:1,players:1,repeat:1,week:1,eligible:1,returned:1});
  assert.deepEqual(reach.sources.find(r=>r.source==="club01"),{...reach.india,source:"club01"});
  advance(30);
  assert.equal((await report()).reach.all.players,0);
  const setting={kind:"configure",channel:"https://whatsapp.com/channel/Test123456789"};
  assert.equal((await send(setting)).status,401);
  assert.equal((await send({...setting,channel:"https://example.org/channel/1234567890"},true)).status,400);
  assert.equal((await send(setting,true)).status,200);
  assert.equal((await report()).channel,setting.channel);
  await send({...setting,channel:""},true);
  assert.equal((await report()).channel,"");
});
