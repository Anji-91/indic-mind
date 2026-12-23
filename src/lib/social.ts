import {randomBytes,randomUUID} from "node:crypto";
import {indiaDay,type Store} from "./pilot.ts";
import {turns} from "./dilemma.ts";

export const socialSchema=[
  `CREATE TABLE IF NOT EXISTS im_ballots(slug TEXT NOT NULL, voter TEXT NOT NULL, day TEXT NOT NULL,
    initial_pick INTEGER NOT NULL, final_pick INTEGER NOT NULL, PRIMARY KEY(slug,voter))`,
  `CREATE TABLE IF NOT EXISTS im_invites(id TEXT PRIMARY KEY, manager TEXT NOT NULL, expires TEXT NOT NULL,
    questions TEXT NOT NULL, picks TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS im_cases(id TEXT PRIMARY KEY, member TEXT NOT NULL REFERENCES im_members(id) ON DELETE CASCADE,
    created TEXT NOT NULL, due TEXT NOT NULL, scene TEXT NOT NULL, question TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 0,
    result TEXT, reflection TEXT, published INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS im_predictions(story TEXT NOT NULL REFERENCES im_cases(id) ON DELETE CASCADE,
    member TEXT NOT NULL REFERENCES im_members(id) ON DELETE CASCADE, answer TEXT NOT NULL, PRIMARY KEY(story,member))`,
  "CREATE INDEX IF NOT EXISTS im_predictions_member ON im_predictions(member)",
  "CREATE INDEX IF NOT EXISTS im_case_dates ON im_cases(due)",
];

type Query=Store["query"];
type Input=Record<string,unknown>;
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
const fail=(error="Check your choices and try again.",status=400)=>reply({error},status);
const validKey=(key:unknown):key is string=>typeof key==="string"&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(key);
const slugOK=(slug:unknown)=>typeof slug==="string"&&Object.hasOwn(turns,slug);
const picksOK=(value:unknown)=>typeof value==="string"&&/^[012]{5}$/.test(value);
const yesNo=(value:unknown)=>value==="yes"||value==="no";

export async function expireSocial(query:Query,now:number){
  await query("DELETE FROM im_ballots WHERE day<?",[indiaDay(now,-89)]);
  await query("DELETE FROM im_invites WHERE expires<=?",[new Date(now).toISOString()]);
  await query("DELETE FROM im_cases WHERE due<=?",[indiaDay(now,-90)]);
}

// Only dispatched after checking the dashboard credential in community().
export async function reviewCases(query:Query,input:Input,today:string){
  const {id,action}=input;
  if(action!==undefined){
    if(!validKey(id))return fail();
    if(action==="remove")await query("DELETE FROM im_cases WHERE id=?",[id]);
    else if(action==="approve")await query("UPDATE im_cases SET approved=1 WHERE id=? AND due>?",[id,today]);
    else if(action==="publish")await query("UPDATE im_cases SET published=1 WHERE id=? AND approved=1 AND result IS NOT NULL",[id]);
    else if(action==="rejectUpdate")await query("UPDATE im_cases SET reflection=NULL,result=NULL WHERE id=? AND published=0",[id]);
    else return fail();
  }
  return reply(await query(`SELECT id,scene,question,due,approved,reflection,result,published FROM im_cases
    ORDER BY approved, published, CASE WHEN result IS NULL THEN 1 ELSE 0 END, created DESC LIMIT 100`));
}

export async function social(query:Query,input:Input,now:number,digest:(key:string)=>string,member:string,alias:string,suspended:boolean){
  const {kind,id,slug,key,first,second,questions,picks,answer}=input;
  const today=indiaDay(now),stamp=new Date(now).toISOString();
  if(kind==="social.poll"||kind==="social.vote"||kind==="social.withdraw"){
    if(typeof slug!=="string"||!slugOK(slug))return fail();
    const voter=validKey(key)?digest("vote:"+slug+":"+key):"";
    if(kind!=="social.poll"&&!voter)return fail();
    if(kind==="social.vote"){
      if(typeof first!=="number"||![0,1,2].includes(first)||typeof second!=="number"||![0,1,2].includes(second))return fail();
      await query(`INSERT INTO im_ballots(slug,voter,day,initial_pick,final_pick) VALUES(?,?,?,?,?)
        ON CONFLICT(slug,voter) DO UPDATE SET day=excluded.day, initial_pick=excluded.initial_pick, final_pick=excluded.final_pick`,
        [slug,voter,today,String(first),String(second)]);
    }
    if(kind==="social.withdraw")await query("DELETE FROM im_ballots WHERE slug=? AND voter=?",[slug,voter]);
    const rows=await query(`SELECT initial_pick,final_pick,COUNT(*) AS n,MAX(CASE WHEN voter=? THEN 1 ELSE 0 END) AS mine
      FROM im_ballots WHERE slug=? AND day>=? GROUP BY initial_pick,final_pick`,[voter,slug,indiaDay(now,-89)]);
    const before=[0,0,0],after=[0,0,0];
    let total=0,changed=0;
    for(const row of rows){
      const n=Number(row.n);
      total+=n;
      before[Number(row.initial_pick)]+=n;
      after[Number(row.final_pick)]+=n;
      if(row.initial_pick!==row.final_pick)changed+=n;
    }
    return reply({total,mine:rows.some(r=>Number(r.mine)===1),stats:total>=5?{before,after,changed}:null});
  }
  if(kind==="social.create"){
    if(!validKey(key)||!Array.isArray(questions)||questions.length!==5||new Set(questions).size!==5||!questions.every(slugOK)||!picksOK(picks))return fail();
    const token=randomBytes(24).toString("base64url");
    const expires=new Date(now+7*86400000).toISOString();
    await query("INSERT INTO im_invites(id,manager,expires,questions,picks) VALUES(?,?,?,?,?)",[token,digest("manage:"+key),expires,JSON.stringify(questions),String(picks)]);
    return reply({id:token,expires});
  }
  if(kind==="social.open"||kind==="social.reveal"||kind==="social.revoke"){
    if(typeof id!=="string"||!/^[\w-]{32}$/.test(id))return fail();
    if(kind==="social.revoke"){
      if(!validKey(key))return fail();
      await query("DELETE FROM im_invites WHERE id=? AND manager=?",[id,digest("manage:"+key)]);
      return reply({});
    }
    const [invite]=await query("SELECT questions,picks,expires FROM im_invites WHERE id=? AND expires>?",[id,stamp]);
    if(!invite)return fail("This link has expired or been removed.",404);
    if(kind==="social.reveal"&&!picksOK(input.guesses))return fail();
    return reply({questions:JSON.parse(String(invite.questions)),expires:invite.expires,picks:kind==="social.reveal"?invite.picks:undefined});
  }

  if(kind==="social.stories"){
    // Pending content is visible solely to its author and the review queue.
    const rows=await query(`SELECT c.id,c.scene,c.question,c.due,c.approved,c.published,c.result,c.reflection,
      CASE WHEN c.member=? THEN 1 ELSE 0 END AS mine,p.answer,
      (SELECT COUNT(*) FROM im_predictions WHERE story=c.id) AS total,
      (SELECT COUNT(*) FROM im_predictions WHERE story=c.id AND answer='yes') AS positive
      FROM im_cases c JOIN im_members m ON m.id=c.member
      LEFT JOIN im_predictions p ON p.story=c.id AND p.member=?
      WHERE (c.member=? OR (c.approved=1 AND m.suspended=0)) AND c.due>?
      ORDER BY mine DESC, CASE WHEN p.answer IS NULL THEN 1 ELSE 0 END,c.created DESC LIMIT 100`,[member,member,member,indiaDay(now,-90)]);
    return reply({alias:alias||null,today,suspended,stories:rows.map(r=>({
      ...r,total:Number(r.total),positive:Number(r.total)>=5&&(r.answer||today>=String(r.due))?Number(r.positive):null,
      result:r.mine||r.published?r.result:null,reflection:r.mine||r.published?r.reflection:null,
    }))});
  }
  if(!member||input.as!==alias)return fail("Sign in again to continue.",401);
  if(kind==="social.delete"&&validKey(id)){
    await query("DELETE FROM im_cases WHERE id=? AND member=?",[id,member]);
    return reply({});
  }
  if(suspended)return fail("Publishing is paused for this account.",403);
  const clean=(text:unknown,min:number,max:number)=>{
    if(typeof text!=="string")return "";
    const s=text.trim();
    return s.length>=min&&s.length<=max&&!/@|https?:|www\.|(?:\d[\s().+-]*){7}/i.test(s)?s:"";
  };
  if(kind==="social.submit"){
    const scene=clean(input.scene,30,600),question=clean(input.question,10,150);
    if(!scene||!question.endsWith("?")||input.consent!==true||(input.days!==30&&input.days!==90))
      return fail("Check the lengths, end the question with ? and remove contact details or links.");
    await query("INSERT INTO im_cases(id,member,created,due,scene,question) VALUES(?,?,?,?,?,?)",[randomUUID(),member,stamp,indiaDay(now,input.days),scene,question]);
    return reply({});
  }
  if(!validKey(id)||!yesNo(answer))return fail();
  if(kind==="social.predict"){
    const rows=await query(`INSERT INTO im_predictions(story,member,answer)
      SELECT c.id,?,? FROM im_cases c JOIN im_members m ON m.id=c.member WHERE c.id=? AND c.approved=1
      AND m.suspended=0 AND c.member<>? AND c.due>? ON CONFLICT(story,member) DO NOTHING RETURNING story`,[member,answer,id,member,today]);
    return rows.length?reply({}):fail("This prediction is closed or already saved.",409);
  }
  if(kind==="social.resolve"){
    const reflection=clean(input.reflection,10,400);
    if(!reflection||input.consent!==true)return fail("Write 10–400 characters without links or contact details.");
    const rows=await query(`UPDATE im_cases SET result=?,reflection=? WHERE id=? AND member=? AND approved=1 AND due<=? AND result IS NULL RETURNING id`,
      [answer,reflection,id,member,today]);
    return rows.length?reply({}):fail("This update is unavailable or already submitted.",409);
  }
  return fail();
}
