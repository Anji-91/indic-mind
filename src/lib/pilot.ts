import {sourceCode,reach} from "./campaign.ts";
import {createHash,createHmac,timingSafeEqual} from "node:crypto";
import postgres from "postgres";
import type {DatabaseSync} from "node:sqlite";

type Query = (sql:string, values?:string[])=>Promise<Record<string,unknown>[]>;
export type Store = {query:Query; close:()=>Promise<void>};
const dayMs=86400000;
export const indiaDay=(now:number,offset=0)=>new Date(now+19800000+offset*dayMs).toISOString().slice(0,10);

export async function openStore(url?:string, file?:string):Promise<Store>{
  let store:Store;
  if(url){
    const sql=postgres(url,{max:3,idle_timeout:15,connect_timeout:8,prepare:false,onnotice:()=>{}});
    store={
      async query(statement,args=[]){
        let n=0;
        return await sql.unsafe(statement.replace(/\?/g,()=>"$"+(++n)),args);
      },
      close:()=>sql.end()
    };
  }else if(file){
    const sqlite=process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite");
    const db:DatabaseSync=new sqlite.DatabaseSync(file);
    db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON");
    store={query:async (statement,args=[])=>db.prepare(statement).all(...args),close:async()=>db.close()};
  }else throw Error("Missing database configuration");

  try{
    for(const statement of [
      "CREATE TABLE IF NOT EXISTS im_visits (day TEXT NOT NULL, visitor TEXT NOT NULL, workbook INTEGER NOT NULL, PRIMARY KEY(day,visitor))",
      "CREATE INDEX IF NOT EXISTS im_returning ON im_visits(visitor,day)",
      "CREATE TABLE IF NOT EXISTS im_completions (day TEXT NOT NULL, visitor TEXT NOT NULL, next_day TEXT NOT NULL, PRIMARY KEY(day,visitor))",
      "CREATE TABLE IF NOT EXISTS im_origin(visitor TEXT PRIMARY KEY,day TEXT NOT NULL,source TEXT NOT NULL,region TEXT NOT NULL)",
      "CREATE TABLE IF NOT EXISTS im_config(setting TEXT PRIMARY KEY, value TEXT NOT NULL)",
      "CREATE TABLE IF NOT EXISTS im_interest (vote TEXT PRIMARY KEY, day TEXT NOT NULL)",
      "CREATE TABLE IF NOT EXISTS im_feedback (id TEXT PRIMARY KEY, day TEXT NOT NULL, created TEXT NOT NULL, category TEXT NOT NULL, message TEXT NOT NULL)",
      "CREATE TABLE IF NOT EXISTS im_limits (bucket TEXT PRIMARY KEY, day TEXT NOT NULL, hits INTEGER NOT NULL)"
    ]) await store.query(statement);
    return store;
  }catch(err){await store.close();throw err}
}

type Settings={secret:string;admin:string;store:()=>Promise<Store>;clock?:()=>number};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const digest=(s:string)=>createHash("sha256").update(s).digest();
const reply=(status:number,body:unknown={ok:false})=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
const keys=(input:Record<string,unknown>,allowed:string[])=>Object.keys(input).every(k=>allowed.includes(k));

export function pilot({secret,admin,store,clock=Date.now}:Settings){
  let cleaned="";
  return async function handle(req:Request,ip:string){
    if(!secret||secret.length<32||!admin||admin.length<32||secret===admin)return reply(503);
    if(req.method!=="POST")return reply(405);
    const origin=req.headers.get("origin");
    if(!origin||!URL.canParse(origin)||!/^https?:$/.test(new URL(origin).protocol)||new URL(origin).host!==(req.headers.get("host")??new URL(req.url).host))return reply(403);
    if(!req.headers.get("content-type")?.startsWith("application/json"))return reply(415);
    if(Number(req.headers.get("content-length"))>8192||!req.body)return reply(413);
    let input:Record<string,unknown>;
    try{
      const reader=req.body.getReader();
      const decoder=new TextDecoder();
      let bytes=0,body="";
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        bytes+=value.length;
        if(bytes>8192){await reader.cancel();return reply(413)}
        body+=decoder.decode(value,{stream:true});
      }
      input=JSON.parse(body+decoder.decode());
      if(!input||typeof input!=="object"||Array.isArray(input))return reply(400);
    }catch{return reply(400)}
    const {kind,id,workbook,category,message}=input;
    const owner=kind==="report"||kind==="delete"||kind==="configure";
    if(owner&&!timingSafeEqual(digest(req.headers.get("authorization")??""),digest("Bearer "+admin)))return reply(401);
    if(!["report","configure"].includes(String(kind))&&(typeof id!=="string"||!uuid.test(id)))return reply(400);
    switch(kind){
      case "report": if(!keys(input,["kind"]))return reply(400);break;
      case "configure":
        if(!keys(input,["kind","channel"])||typeof input.channel!=="string"||
          (input.channel!==""&&!/^https:\/\/whatsapp\.com\/channel\/[a-zA-Z0-9_-]{10,80}$/.test(input.channel)))return reply(400);
        break;
      case "delete": if(!keys(input,["kind","id"]))return reply(400);break;
      case "interest":return reply(410);
      case "visit":
      case "complete":
        if(kind==="visit"&&typeof workbook!=="boolean")return reply(400);
        if(!keys(input,["kind","id","source","region",...(kind==="visit"?["workbook"]:[])])||
          (input.source!==undefined&&(typeof input.source!=="string"||!sourceCode.test(input.source)))||
          (input.region!==undefined&&input.region!=="in"&&input.region!=="unknown"))return reply(400);
        break;
      case "feedback":
        if(!keys(input,["kind","id","category","message"])||typeof category!=="string"||
          !["Suggestion","Reading correction","Bug","Something I liked"].includes(category)||
          typeof message!=="string"||!message.trim()||message.length>1200||message.includes("\0"))return reply(400);
        break;
      default:return reply(400);
    }
    const now=clock(),day=indiaDay(now);
    const hash=(value:string)=>createHmac("sha256",secret).update(value).digest("hex");
    try{
      const {query}=await store();
      if(cleaned!==day){
        for(const table of ["im_origin","im_visits","im_completions","im_feedback","im_interest","im_limits"]){
          await query("DELETE FROM "+table+" WHERE day < ?",[table==="im_limits"?day:indiaDay(now,-89)]);
        }
        cleaned=day;
      }
      if(!owner){
        const limit=kind==="feedback"?12:1500;
        const [rate]=await query("INSERT INTO im_limits(bucket,day,hits) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=im_limits.hits+1 RETURNING hits",[hash(day+":"+kind+":"+ip),day]);
        if(Number(rate.hits)>limit)return reply(429);
      }
      switch(kind){
        case "configure":
          await query("INSERT INTO im_config(setting,value) VALUES('channel',?) ON CONFLICT(setting) DO UPDATE SET value=excluded.value",[String(input.channel)]);
          break;
        case "complete":
        case "visit":
          if(input.source)await query("INSERT INTO im_origin(visitor,day,source,region) VALUES(?,?,?,?) ON CONFLICT(visitor) DO NOTHING",
            [hash("visitor:"+id),day,String(input.source),String(input.region??"unknown")]);
          await query("INSERT INTO im_visits(day,visitor,workbook) VALUES(?,?,"+(workbook?"1":"0")+") ON CONFLICT(day,visitor) DO UPDATE SET workbook=CASE WHEN excluded.workbook=1 THEN 1 ELSE im_visits.workbook END",[day,hash("visitor:"+id)]);
          if(kind==="complete"){
            await query("INSERT INTO im_completions(day,visitor,next_day) VALUES(?,?,?) ON CONFLICT(day,visitor) DO NOTHING",[day,hash("visitor:"+id),indiaDay(now,1)]);
          }
          break;
        case "feedback":
          await query("INSERT INTO im_feedback(id,day,created,category,message) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING",[id as string,day,new Date(now).toISOString(),category as string,(message as string).trim()]);
          break;
        case "delete":
          await query("DELETE FROM im_feedback WHERE id=?",[id as string]);
          break;
        case "report":return reply(200,await summarize(query,now));
      }
      return reply(200,{ok:true,day});
    }catch{return reply(503)}
  };
}

async function summarize(query:Query,now:number){
  const start=indiaDay(now,-29);
  const [visits,votes,feedback,totals,rounds]=await Promise.all([
    query(`WITH history AS (
      SELECT day,workbook,LAG(day) OVER(PARTITION BY visitor ORDER BY day) AS previous
      FROM im_visits
    ) SELECT day,COUNT(*) AS readers,COUNT(previous) AS returning_count,SUM(workbook) AS previews,previous
      FROM history WHERE day>=? GROUP BY day,previous`,[start]),
    query("SELECT day,COUNT(*) AS votes FROM im_interest WHERE day>=? GROUP BY day",[start]),
    query("SELECT id,created,category,message FROM im_feedback ORDER BY created DESC LIMIT 100"),
    query("SELECT (SELECT COUNT(*) FROM im_interest) AS votes,(SELECT COUNT(*) FROM im_feedback) AS feedback"),
    query(`SELECT c.day,COUNT(*) AS finished,COUNT(v.visitor) AS revisited,COUNT(r.visitor) AS repeated
      FROM im_completions c
      LEFT JOIN im_visits v ON v.day=c.next_day AND v.visitor=c.visitor
      LEFT JOIN im_completions r ON r.day=c.next_day AND r.visitor=c.visitor
      WHERE c.day>=? GROUP BY c.day`,[start])
  ]);
  const days=Array.from({length:30},(_,i)=>{
    const day=indiaDay(now,-i);
    const round=rounds.find(r=>r.day===day);
    const row={day,finished:Number(round?.finished??0),
      revisited:i===0?null:Number(round?.revisited??0),
      repeated:i===0?null:Number(round?.repeated??0),readers:0,returning:0,consecutive:0,previews:0,interest:Number(votes.find(v=>v.day===day)?.votes??0)};
    for(const record of visits)if(record.day===day){
      row.readers+=Number(record.readers);
      row.returning+=Number(record.returning_count);
      row.previews+=Number(record.previews);
      if(record.previous===indiaDay(now,-i-1))row.consecutive+=Number(record.readers);
    }
    return row;
  });
  const [origins,config]=await Promise.all([
    query(`WITH finishes AS (
      SELECT visitor,day,ROW_NUMBER() OVER(PARTITION BY visitor ORDER BY day) AS position_in_window
      FROM im_completions WHERE day>=?
    ), players AS (
      SELECT visitor,MIN(day) AS first_day,MAX(day) AS last_day,
        MAX(CASE WHEN position_in_window=2 THEN day END) AS second_day FROM finishes GROUP BY visitor
    )
    SELECT o.source,o.region,p.first_day,p.second_day,p.last_day
      FROM (SELECT DISTINCT visitor FROM im_visits WHERE day>=?) v
      LEFT JOIN players p ON p.visitor=v.visitor LEFT JOIN im_origin o ON o.visitor=v.visitor`,[start,start]),
    query("SELECT value FROM im_config WHERE setting='channel'")
  ]);
  return {reach:reach(origins,now),channel:config[0]?.value??"",days,feedback,interest90:Number(totals[0].votes),feedback90:Number(totals[0].feedback)};
}
