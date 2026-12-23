import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {community} from "../src/lib/community.ts";
import {openStore} from "../src/lib/pilot.ts";
import {weekStart,challenge} from "../src/lib/weekly.ts";

async function setup(t) {
  const url=process.env.COMMUNITY_TEST_DATABASE_URL;
  if(url){
    const target=new URL(url);
    assert.equal(target.hostname,"127.0.0.1");
    assert.equal(target.port,"56786");
    assert.equal(target.username,"indic_checks");
    assert.equal(target.search,"");
  }
  const db=await openStore(url,":memory:");
  t.after(async()=>{
    if(url)await db.query("TRUNCATE im_members,im_weather,im_limits,im_ballots,im_invites,im_groups CASCADE");
    await db.close();
  });
  const admin=randomUUID();
  let now=Date.parse("2026-12-19T07:00:00Z");
  const results=[null,1,0];
  const handle=community({secret:randomUUID(),admin,store:async()=>db,clock:()=>now,weather:async()=>results.shift()});
  const host="https://example.test";
  const call=async(data,cookie="",owner=false,origin=host)=>{
    const r=await handle(new Request(host+"/api/community/",{
      method:"POST",headers:{origin,cookie,"content-type":"application/json",...(owner?{authorization:"Bearer "+admin}:{})},
      body:JSON.stringify(data),
    }),"local");
    assert.match(r.headers.get("cache-control"),/no-store/);
    return {status:r.status,cookie:r.headers.get("set-cookie")??"",data:await r.json()};
  };
  const join=async alias=>{
    const result=await call({kind:"join",alias});
    assert.equal(result.status,200);
    assert.match(result.cookie,/HttpOnly.*Secure/);
    return {session:result.cookie.split(";")[0],key:result.data.key};
  };
  const room=async(cookie,reveal=true)=>(await call({kind:"room",reveal},cookie)).data;
  return {call,join,room,db,advance:days=>{now+=days*86400000}};
}

test("poll consent, duplicate updates, threshold, withdrawal and 90 day expiry",async t=>{
  const {call,advance}=await setup(t);
  const vote={kind:"social.vote",slug:"credit",key:randomUUID(),first:0,second:1};
  for(const change of [{first:"1"},{second:3},{key:null},{slug:"constructor"}])
    assert.equal((await call({...vote,...change})).status,400);
  assert.deepEqual((await call({kind:"social.poll",slug:"credit"})).data,{total:0,mine:false,stats:null});
  await Promise.all(Array.from({length:5},()=>call(vote)));
  assert.deepEqual((await call({...vote,second:2})).data,{total:1,mine:true,stats:null});
  for(let i=0;i<4;i++)await call({...vote,key:randomUUID()});
  assert.deepEqual((await call({kind:"social.poll",slug:"credit"})).data,
    {mine:false,total:5,stats:{before:[5,0,0],after:[0,4,1],changed:5}});
  assert.deepEqual((await call({...vote,kind:"social.withdraw"})).data,{total:4,mine:false,stats:null});
  advance(90);
  assert.equal((await call({kind:"social.poll",slug:"credit"})).data.total,0);
});

test("friend answers require completed guesses, expire in a week and support revocation",async t=>{
  const {call,advance}=await setup(t);
  const create={kind:"social.create",key:randomUUID(),questions:["offer","credit","beauty","dream","identity"],picks:"01210"};
  for(const change of [{key:undefined},{picks:"12345"},{questions:Array(5).fill("offer")},{questions:[...create.questions,"x"]}])
    assert.equal((await call({...create,...change})).status,400);
  const {id,expires}=(await call(create)).data;
  assert.match(id,/^[\w-]{32}$/);
  const read={kind:"social.open",id};
  assert.deepEqual((await call(read)).data,{questions:create.questions,expires});
  assert.equal((await call({kind:"social.reveal",id,guesses:"0"})).status,400);
  await call({kind:"social.revoke",id,key:randomUUID()});
  assert.equal((await call({kind:"social.reveal",id,guesses:"00211"})).data.picks,create.picks);
  await call({kind:"social.revoke",id,key:create.key});
  assert.equal((await call(read)).status,404);
  const other=(await call(create)).data.id;
  advance(7);
  assert.equal((await call({...read,id:other})).status,404);
});

for(const days of [30,90])test("story consent, moderation, blind predictions, author controls and expiry at "+days+" days",async t=>{
  const {call,join,advance}=await setup(t);
  const {session:author,key}=await join("Willow");
  const {session:reader,key:readerKey}=await join("Pine");
  const submit={kind:"social.submit",as:"Willow",consent:true,days,scene:"I decided to start practising every morning before work.",question:"Will I finish twenty sessions?"};
  const feed=async session=>(await call({kind:"social.stories"},session)).data.stories;
  const review=async(action,id)=>call({kind:"caseReview",action,id},"",true);
  assert.equal((await call(submit)).status,401);
  for(const change of [{consent:false},{days:17},{scene:submit.scene+" contact@example.org"}])
    assert.equal((await call({...submit,...change},author)).status,400);
  assert.equal((await call(submit,author)).status,200);
  assert.equal((await call({kind:"caseReview"},reader)).status,401);
  assert.deepEqual(await feed(),[]);
  const [{id}]=await feed(author);
  const predict={kind:"social.predict",id,as:"Pine",answer:"yes"};
  assert.equal((await call(predict,reader)).status,409);
  await review("approve",id);
  assert.ok(!JSON.stringify(await feed()).includes("Willow"));
  assert.equal((await call({...predict,as:"Willow"},author)).status,409);
  assert.equal((await call(predict,reader)).status,200);
  assert.equal((await call({...predict,answer:"no"},reader)).status,409);
  assert.equal((await feed(reader))[0].answer,"yes");
  assert.equal((await feed())[0].answer,null);
  const update={kind:"social.resolve",id,as:"Willow",consent:true,answer:"no",reflection:"I switched to practising in the evenings."};
  assert.equal((await call(update,author)).status,409);
  await call({kind:"social.delete",id,as:"Pine"},reader);
  advance(days);
  const author2=(await call({kind:"login",key})).cookie.split(";")[0];
  const reader2=(await call({kind:"login",key:readerKey})).cookie.split(";")[0];
  const late=await join("Birch");
  assert.equal((await call({...predict,as:"Birch"},late.session)).status,409);
  assert.equal((await call({...update,as:"Pine"},reader2)).status,409);
  assert.equal((await call(update,author2)).status,200);
  assert.equal((await feed(reader2))[0].reflection,null);
  assert.equal((await feed())[0].result,null);
  await review("rejectUpdate",id);
  assert.equal((await call(update,author2)).status,200);
  await review("publish",id);
  assert.equal((await feed())[0].reflection,update.reflection);
  assert.equal((await feed(reader2))[0].result,"no");
  if(days===30)await call({kind:"social.delete",id,as:"Willow"},author2);
  else advance(90);
  assert.deepEqual(await feed(),[]);
});

test("session secrets, nickname reservation, sign-out and account deletion",async t=>{
  const {join,call,room,db}=await setup(t);
  const {session,key}=await join("Maple");
  assert.equal((await call({kind:"join",alias:"maple"})).status,409);
  assert.equal((await call({kind:"join",alias:"Admin"})).status,400);
  assert.equal((await room(session)).alias,"Maple");
  assert.ok(!JSON.stringify(await db.query("SELECT * FROM im_members")).includes(key));
  assert.equal((await call({kind:"erase",confirm:"Maple"},session,false,"https://other.test")).status,403);
  await call({kind:"logout"},session);
  assert.equal((await room(session)).alias,null);
  const other=await call({kind:"login",key});
  assert.equal(other.status,200);
  assert.equal((await call({kind:"erase",confirm:"Maple"},other.cookie)).status,200);
  assert.equal((await call({kind:"login",key})).status,401);
  assert.equal((await db.query("SELECT * FROM im_sessions")).length,0);
});

test("two readers can reconsider, discuss, report, moderate and remove a thread",async t=>{
  const {call,join,room,advance}=await setup(t);
  const a=await join("Neem"),b=await join("River");
  const day=(await room()).day;
  const post={kind:"post",day,first:0,second:2,body:"I would look for a third option."};
  assert.equal((await call(post)).status,401);
  assert.equal((await call({...post,as:"River"},a.session)).status,409);
  assert.equal((await call({...post,body:a.key},a.session)).status,400);
  assert.equal((await call(post,a.session)).status,200);
  assert.equal((await call(post,a.session)).status,409);
  assert.equal((await room(b.session,false)).posts,null);
  const [{id,alias,mine}]=(await room(b.session)).posts;
  assert.equal(alias,"Neem");assert.equal(mine,false);
  assert.equal((await call({kind:"remove",id},b.session)).status,404);
  const reply={kind:"reply",id,day,body:"Could timing change your view?",tag:"Ask a question"};
  assert.equal((await call(reply,b.session)).status,200);
  assert.equal((await room()).posts.length,2);
  await call({kind:"flag",id,reason:"Spam"},b.session);
  assert.equal((await call({kind:"queue"},a.session)).status,401);
  const queue=(await call({kind:"queue"},"",true)).data;
  assert.equal(queue[0].reports,"Spam");
  for(const [action,n] of [["hide",0],["restore",2],["suspend",0],["reinstate",2],["dismiss",2]]){
    assert.equal((await call({kind:"moderate",id,action},"",true)).status,200);
    assert.equal((await room()).posts.length,n);
    if(action==="suspend")assert.equal((await call(reply,a.session)).status,403);
  }
  advance(1);
  assert.equal((await call(reply,b.session)).status,409);
  assert.equal((await call({kind:"room",day})).data.posts.length,2);
  await call({kind:"remove",id},a.session);
  assert.equal((await call({kind:"room",day})).data.posts.length,0);
});

test("forecasts lock, stay blind, aggregate and resolve only with a valid observation",async t=>{
  const {call,join,advance}=await setup(t);
  const result=async s=>(await call({kind:"forecast"},s)).data;
  const week=(await result()).event.week;
  assert.equal(week,"2026-12-14");
  assert.equal(weekStart("2026-12-20"),week);
  assert.equal(challenge(week).target,"2026-12-21");
  const {session}=await join("Monsoon");
  const pick={kind:"predict",week,chance:75};
  assert.equal((await call({...pick,chance:101},session)).status,400);
  assert.equal((await call(pick,session)).status,200);
  assert.equal((await call(pick,session)).status,409);
  assert.equal((await result(session)).average,null);
  for(let i=0;i<4;i++)await call({...pick,chance:50},(await join("Person"+i)).session);
  assert.equal((await result(session)).average,55);
  assert.equal((await result()).average,null);
  advance(2);
  assert.equal((await call(pick,session)).status,409);
  advance(7);
  assert.equal((await result(session)).meanScore,null);
  assert.equal((await result(session)).meanScore,null);
  advance(1);
  assert.equal((await result(session)).meanScore,0.0625);
  assert.equal((await result(session)).history[0].mm,1);
});

test("sessions expire, old posts are removed and request size is bounded",async t=>{
  const {call,join,advance,room,db}=await setup(t);
  const {session}=await join("Mountain");
  const {day}=await room();
  const post={kind:"post",day,first:1,second:1,body:"A clear explanation"};
  assert.equal((await call({...post,body:"x".repeat(9000)},session)).status,400);
  await call(post,session);
  advance(31);
  assert.equal((await room(session)).alias,null);
  assert.equal((await call({kind:"room",day})).status,400);
  advance(60);
  await room();
  assert.equal((await db.query("SELECT * FROM im_entries")).length,0);
});
test("group rounds enforce access, five submissions, withdrawal, host controls and expiry",async t=>{
  const {call,advance,db}=await setup(t);
  const manager=randomUUID(),key=randomUUID();
  const create={kind:"group.create",manager,slug:"credit",next:"salary"};
  assert.equal((await call({...create,next:"credit"})).status,400);
  const {id}= (await call(create)).data;
  assert.match(id,/^[\w-]{32}$/);
  const read={kind:"group.read",id};
  const submit={kind:"group.submit",id,key,slug:"credit",first:0,second:1};
  assert.equal((await call({...submit,slug:"salary"})).status,409);
  assert.equal((await call({...submit,first:3})).status,400);
  assert.equal((await call({...read,kind:"group.unlock",manager:key})).status,403);
  assert.equal((await call({...read,kind:"group.close"})).status,403);
  assert.equal((await call(submit)).status,200);
  assert.equal((await call(submit)).status,409);
  for(let i=0;i<3;i++)await call({...submit,key:randomUUID()});
  assert.equal((await call({...read,manager})).data.rounds[0].stats,null);
  await call({...submit,key:randomUUID(),second:0});
  assert.equal((await call(read)).data.rounds[0].stats,null);
  for(const role of [{key},{manager}]){
    const {data}=await call({...read,...role});
    assert.deepEqual(data.rounds[0].stats,{before:[5,0,0],after:[1,4,0],changed:4});
    assert.ok(!JSON.stringify(data).includes(key));
  }
  assert.equal((await call({...submit,kind:"group.withdraw"})).data.rounds[0].total,4);
  assert.equal((await call({...read,manager})).data.rounds[0].stats,null);
  const second=(await call(create)).data.id;
  assert.equal((await call({...read,id:second,manager})).data.rounds[0].total,0);
  await call({kind:"group.unlock",id,manager});
  assert.equal((await call({...submit,slug:"salary"})).status,200);
  await call({kind:"group.close",id,manager});
  assert.deepEqual(await db.query("SELECT * FROM im_group_votes").then(rows=>Array.from(rows)),[]);
  assert.equal((await call(read)).status,404);
  advance(2);
  assert.equal((await call({...submit,id:second,slug:"salary"})).status,200);
  advance(5);
  assert.equal((await call({...read,id:second})).status,404);
});
