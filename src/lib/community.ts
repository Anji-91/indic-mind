import {createHmac,randomBytes,randomUUID,timingSafeEqual} from "node:crypto";
import {socialSchema,expireSocial,social,reviewCases} from "./social.ts";
import {groupSchema,groups} from "./groups.ts";
import {lessons} from "../data/wisdom.ts";
import {dailySlug,indiaIndex,turns} from "./dilemma.ts";
import {indiaDay,type Store} from "./pilot.ts";
import {brier} from "./experiments.ts";
import {challenge,weekStart,settle,observe,type Observation} from "./weekly.ts";
import {reasons,replyKinds,type Room,type Forecast} from "./room-types.ts";

type Settings = {
  store:()=>Promise<Store>; secret:string; admin:string;
  clock?:()=>number; weather?:Observation;
};
type Query=Store["query"];
const schema = [
  "CREATE TABLE IF NOT EXISTS im_members(id TEXT PRIMARY KEY, alias TEXT NOT NULL, handle TEXT UNIQUE NOT NULL, key_hash TEXT UNIQUE NOT NULL, suspended INTEGER NOT NULL DEFAULT 0)",
  ...socialSchema,
  ...groupSchema,
  "CREATE TABLE IF NOT EXISTS im_sessions(token TEXT PRIMARY KEY, member TEXT NOT NULL REFERENCES im_members(id) ON DELETE CASCADE, expires TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS im_sessions_member ON im_sessions(member)",
  `CREATE TABLE IF NOT EXISTS im_entries(id TEXT PRIMARY KEY, day TEXT NOT NULL, created TEXT NOT NULL,
    member TEXT NOT NULL REFERENCES im_members(id) ON DELETE CASCADE, parent TEXT REFERENCES im_entries(id) ON DELETE CASCADE,
    body TEXT NOT NULL, first_pick INTEGER, second_pick INTEGER, tag TEXT, hidden INTEGER NOT NULL DEFAULT 0)`,
  "CREATE UNIQUE INDEX IF NOT EXISTS im_one_view ON im_entries(day,member) WHERE parent IS NULL",
  "CREATE INDEX IF NOT EXISTS im_thread ON im_entries(parent)",
  "CREATE INDEX IF NOT EXISTS im_entries_day ON im_entries(day)",
  `CREATE TABLE IF NOT EXISTS im_flags(entry TEXT NOT NULL REFERENCES im_entries(id) ON DELETE CASCADE,
    reporter TEXT NOT NULL REFERENCES im_members(id) ON DELETE CASCADE, reason TEXT NOT NULL, PRIMARY KEY(entry,reporter))`,
  `CREATE TABLE IF NOT EXISTS im_forecasts(week TEXT NOT NULL, member TEXT NOT NULL REFERENCES im_members(id) ON DELETE CASCADE,
    chance INTEGER NOT NULL CHECK(chance BETWEEN 0 AND 100), PRIMARY KEY(week,member))`,
  "CREATE TABLE IF NOT EXISTS im_weather(week TEXT PRIMARY KEY, mm REAL, retry TEXT NOT NULL)",
];

function response(data:unknown,status=200,cookie?:string) {
  const headers = new Headers({"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"});
  if(cookie) headers.set("Set-Cookie",cookie);
  return Response.json(data,{status,headers});
}
const fail=(status:number,error:string)=>response({error},status);
const invalid=()=>fail(400,"Check your submission and try again.");
const denied=()=>fail(401,"Sign in again to continue.");
const makeToken=()=>randomBytes(24).toString("base64url");

async function parse(req:Request) {
  const reader=req.body?.getReader();
  if(!reader)return;
  const chunks:Uint8Array[]=[];
  let size=0;
  for(;;) {
    const {value,done}=await reader.read();
    if(done)break;
    size+=value.length;
    if(size>8192){await reader.cancel();return}
    chunks.push(value);
  }
  const data:unknown=JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if(data && typeof data==="object" && !Array.isArray(data))return data as Record<string,unknown>;
}

async function moderate(query:Query,kind:string,id:string,action:unknown) {
  if(kind==="moderate"){
    if(!id)return invalid();
    if(action==="hide"||action==="restore"){
      await query("UPDATE im_entries SET hidden=? WHERE id=?",[action==="hide"?"1":"0",id]);
    }else if(action==="suspend"||action==="reinstate"){
      await query("UPDATE im_members SET suspended=? WHERE id=(SELECT member FROM im_entries WHERE id=?)",[action==="suspend"?"1":"0",id]);
    }else if(action==="dismiss"){
      await query("DELETE FROM im_flags WHERE entry=?",[id]);
    }else return invalid();
  }
  const queue=await query(`SELECT e.id,e.day,e.created,e.body,e.hidden,m.alias,m.suspended,
    (SELECT COUNT(*) FROM im_flags f WHERE f.entry=e.id) AS flags
    FROM im_entries e JOIN im_members m ON m.id=e.member
    ORDER BY flags DESC,e.hidden DESC,m.suspended DESC,e.created DESC LIMIT 100`);
  const reports=await query("SELECT entry,reason FROM im_flags GROUP BY entry,reason");
  return response(queue.map(entry=>({...entry,reports:reports.filter(r=>r.entry===entry.id).map(r=>r.reason).join(", ")})));
}

async function forecasts(store:Store,now:number,member:string,weather:Observation) {
  const today=indiaDay(now);
  const week=weekStart(today);
  await settle(store,now,today,weather);
  const rows=await store.query(`SELECT f.week,f.chance,w.mm FROM im_forecasts f LEFT JOIN im_weather w ON w.week=f.week
    WHERE f.member=? ORDER BY f.week DESC`,[member]);
  const chance=rows.find(r=>r.week===week)?.chance;
  const [stats]=await store.query("SELECT COUNT(*) AS total,AVG(chance) AS mean FROM im_forecasts WHERE week=?",[week]);
  const history=rows.filter(r=>r.week!==week).map(r=>({
    ...challenge(String(r.week)),chance:Number(r.chance),mm:r.mm===null?null:Number(r.mm),
    score:r.mm===null?null:brier(Number(r.chance),Number(r.mm)>=1?1:0),
  }));
  const scores=history.flatMap(h=>h.score===null?[]:[h.score]);
  return response({
    event:challenge(week),chance:chance===undefined?null:Number(chance),count:Number(stats.total),
    average:chance!==undefined&&Number(stats.total)>=5?Number(stats.mean):null,
    history,meanScore:scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null,resolved:scores.length,
  } satisfies Forecast);
}

export function community({store,secret,admin,clock=Date.now,weather=observe}:Settings) {
  let init:Promise<Store>|undefined;
  let cleaned="";
  async function setup(){
    const db=await store();
    for(const sql of schema)await db.query(sql);
    return db;
  }
  return async function handle(req:Request,ip:string) {
    if(secret.length<32||admin.length<32||secret===admin)return fail(503,"Community settings are missing.");
    if(req.method!=="POST")return invalid();
    const origin=req.headers.get("origin");
    if(!origin||!URL.canParse(origin)||!/^https?:$/.test(new URL(origin).protocol)||
      new URL(origin).host!==(req.headers.get("host")??new URL(req.url).host))return fail(403,"Open Indic Mind directly to continue.");
    if(req.headers.get("content-type")?.split(";")[0]!=="application/json")return invalid();
    const input=await parse(req).catch(()=>undefined);
    if(!input||typeof input.kind!=="string")return invalid();
    const {kind,action,body,first,second,tag,chance}=input;
    const id=typeof input.id==="string"&&input.id.length===36?input.id:"";
    const now=clock(),today=indiaDay(now),stamp=new Date(now).toISOString();
    const digest=(s:string)=>createHmac("sha256",secret).update("community:"+s).digest("hex");
    const owner=kind==="caseReview"||kind==="queue"||kind==="moderate";
    if(owner&&!timingSafeEqual(Buffer.from(digest("Bearer "+admin)),Buffer.from(digest(req.headers.get("authorization")??""))))return denied();
    const secure=new URL(origin).protocol==="https:";
    const name=secure?"__Host-im_session":"im_session";
    const session=req.headers.get("cookie")?.split(/;\s*/).find(c=>c.startsWith(name+"="))?.slice(name.length+1)??"";
    const cookie=(token:string)=>name+"="+token+"; Path=/; SameSite=Strict; HttpOnly; Max-Age="+(token?2592000:0)+(secure?"; Secure":"");
    try{
      init??=setup().catch(error=>{init=undefined;throw error});
      const db=await init;
      const {query}=db;
      if(cleaned!==today){
        await query("DELETE FROM im_sessions WHERE expires<=?",[stamp]);
        await query("DELETE FROM im_entries WHERE day<?",[indiaDay(now,-89)]);
        await query("DELETE FROM im_limits WHERE day<?",[today]);
        await expireSocial(query,now);
        await query("DELETE FROM im_groups WHERE expires<=?",[stamp]);
        cleaned=today;
      }
      if(kind==="caseReview")return await reviewCases(query,input,today);
      if(owner)return await moderate(query,kind,id,action);
      const bucket=kind==="join"?"join":kind==="login"?"login":["room","forecast","social.stories","social.open","social.poll","group.read"].includes(kind)?"read":"write";
      const limit={join:12,login:80,read:2000,write:250}[bucket];
      const [rate]=await query("INSERT INTO im_limits(bucket,day,hits) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=im_limits.hits+1 RETURNING hits",[digest(today+":"+bucket+":"+ip),today]);
      if(Number(rate.hits)>limit)return fail(429,"Daily request limit reached. Try again tomorrow.");
      if(kind.startsWith("group."))return await groups(query,input,now,digest);
      if(kind==="join"||kind==="login"){
        let key:string|undefined;
        let member:string;
        if(kind==="join"){
          const alias=typeof input.alias==="string"?input.alias.trim():"";
          if(!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(alias)||/admin|moderator|indicmind|support|^owner$/i.test(alias.replaceAll("_","")))return fail(400,"Choose a different nickname with 3–20 letters, digits or underscores, starting with a letter.");
          key="im_"+makeToken();
          member=randomUUID();
          const added=await query("INSERT INTO im_members(id,alias,handle,key_hash) VALUES(?,?,?,?) ON CONFLICT(handle) DO NOTHING RETURNING id",[member,alias,alias.toLowerCase(),digest("key:"+key)]);
          if(!added.length)return fail(409,"That nickname is taken. Try another.");
        }else{
          if(typeof input.key!=="string"||!/^im_[A-Za-z0-9_-]{32}$/.test(input.key))return denied();
          const [account]=await query("SELECT id FROM im_members WHERE key_hash=?",[digest("key:"+input.key)]);
          if(!account)return fail(401,"That access key didn’t match an account.");
          member=String(account.id);
        }
        const token=makeToken();
        await query("INSERT INTO im_sessions(token,member,expires) VALUES(?,?,?)",[digest("session:"+token),member,new Date(now+2592000000).toISOString()]);
        return response({key},200,cookie(token));
      }
      const hash=digest("session:"+session);
      if(kind==="logout"){
        await query("DELETE FROM im_sessions WHERE token=?",[hash]);
        return response({},200,cookie(""));
      }
      const [user]=session?await query("SELECT m.id,m.alias,m.suspended FROM im_sessions s JOIN im_members m ON m.id=s.member WHERE s.token=? AND s.expires>?",[hash,stamp]):[];
      const member=user?String(user.id):"";
      if(kind.startsWith("social."))return await social(query,input,now,digest,member,String(user?.alias??""),!!user?.suspended);
      if(kind==="forecast")return await forecasts(db,now,member,weather);
      const day=typeof input.day==="string"?input.day:today;
      if(!/^\d{4}-\d\d-\d\d$/.test(day)||day>today||day<indiaDay(now,-6)||!Number.isFinite(Date.parse(day))||indiaDay(Date.parse(day))!==day)return invalid();
      const slug=dailySlug(indiaIndex(Date.parse(day)));
      if(kind==="room"){
        const {title,scene,topic}=lessons.find(t=>t.slug===slug)!;
        const {choices,twist}=turns[slug];
        const [summary]=await query(`SELECT COUNT(*) AS total,MAX(CASE WHEN e.member=? THEN 1 ELSE 0 END) AS mine
          FROM im_entries e JOIN im_members m ON m.id=e.member WHERE e.day=? AND e.parent IS NULL AND e.hidden=0 AND m.suspended=0`,[member,day]);
        const reveal=input.reveal===true||Number(summary.mine)===1||day!==today;
        const rows=reveal?await query(`SELECT e.id,e.created,e.parent,e.body,e.first_pick,e.second_pick,e.tag,m.alias,e.member,
            EXISTS(SELECT 1 FROM im_flags f WHERE f.entry=e.id AND f.reporter=?) AS reported
          FROM im_entries e JOIN im_members m ON m.id=e.member
          LEFT JOIN im_entries p ON p.id=e.parent LEFT JOIN im_members a ON a.id=p.member
          WHERE e.day=? AND e.hidden=0 AND m.suspended=0 AND (e.parent IS NULL OR (p.hidden=0 AND a.suspended=0))
          ORDER BY e.created,e.id`,[member,day]):[];
        return response({day,today,slug,title,scene,topic,twist,choices:[...choices,"I need another option"],
          alias:user?String(user.alias):null,suspended:Boolean(user?.suspended),count:Number(summary.total),
          posts:reveal?rows.map(r=>({id:String(r.id),alias:String(r.alias),created:String(r.created),
            parent:r.parent as string|null,body:String(r.body),first:r.first_pick as number|null,
            second:r.second_pick as number|null,tag:r.tag as string|null,mine:r.member===member,reported:Boolean(r.reported)})):null,
        } satisfies Room);
      }
      if(!user)return denied();
      if(input.as!==undefined&&input.as!==user.alias)return fail(409,"The signed-in account changed. Reload before continuing.");
      if(kind==="erase"){
        if(input.confirm!==user.alias)return invalid();
        await query("DELETE FROM im_members WHERE id=?",[member]);
        return response({},200,cookie(""));
      }
      if(kind==="remove"&&id){
        const removed=await query("DELETE FROM im_entries WHERE id=? AND member=? RETURNING id",[id,member]);
        return removed.length?response({}):fail(404,"Post unavailable.");
      }
      if(user.suspended)return fail(403,"Your account is paused. Use feedback to contact the moderator.");
      if(kind==="predict"){
        if(input.week!==weekStart(today))return fail(409,"A new forecast has opened. Refresh to see it.");
        if(typeof chance!=="number"||!Number.isInteger(chance)||chance<0||chance>100)return invalid();
        const added=await query("INSERT INTO im_forecasts(week,member,chance) VALUES(?,?,?) ON CONFLICT(week,member) DO NOTHING RETURNING week",[input.week,member,String(chance)]);
        return added.length?response({}):fail(409,"Your forecast for this week is already locked.");
      }
      if(kind==="flag"&&id&&typeof input.reason==="string"&&reasons.includes(input.reason)){
        await query(`INSERT INTO im_flags(entry,reporter,reason) SELECT id,?,? FROM im_entries
          WHERE id=? AND member<>? AND hidden=0 ON CONFLICT(entry,reporter) DO NOTHING`,[member,input.reason,id,member]);
        return response({});
      }
      if((kind!=="post"&&kind!=="reply")||typeof body!=="string"||body.trim().length<5||body.length>800||
          /[\u0000-\u0008\u000b-\u001f]|im_[A-Za-z0-9_-]{32}/.test(body))return fail(400,"Use 5–800 characters. Keep access keys private.");
      if(input.day!==today)return fail(409,"Today’s discussion has changed. Refresh to join it.");
      if(kind==="post"){
        if(![first,second].every(n=>typeof n==="number"&&[0,1,2].includes(n)))return invalid();
        const added=await query(`INSERT INTO im_entries(id,day,created,member,body,first_pick,second_pick)
          VALUES(?,?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING id`,[randomUUID(),today,stamp,member,body.trim(),String(first),String(second)]);
        return added.length?response({}):fail(409,"You already shared a view today, or it’s under review.");
      }
      if(!id||typeof tag!=="string"||!replyKinds.includes(tag))return invalid();
      const added=await query(`INSERT INTO im_entries(id,day,created,member,body,parent,tag)
        SELECT ?,?,?,?,?,e.id,? FROM im_entries e JOIN im_members m ON m.id=e.member
        WHERE e.id=? AND e.day=? AND e.parent IS NULL AND e.hidden=0 AND m.suspended=0 RETURNING id`,
        [randomUUID(),today,stamp,member,body.trim(),tag,id,today]);
      return added.length?response({}):fail(404,"This thread is no longer available.");
    }catch{return fail(503,"Community storage is unavailable. Please retry in a moment.")}
  };
}
