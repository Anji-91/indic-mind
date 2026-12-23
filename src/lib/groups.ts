import {randomBytes} from "node:crypto";
import type {Store} from "./pilot.ts";
import {turns} from "./dilemma.ts";

export const groupSchema=[
  `CREATE TABLE IF NOT EXISTS im_groups(id TEXT PRIMARY KEY, manager TEXT NOT NULL,
    expires TEXT NOT NULL, first_slug TEXT NOT NULL, next_slug TEXT NOT NULL, unlock_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS im_group_votes(
    room TEXT NOT NULL REFERENCES im_groups(id) ON DELETE CASCADE, slug TEXT NOT NULL, voter TEXT NOT NULL,
    initial_pick INTEGER NOT NULL, final_pick INTEGER NOT NULL, PRIMARY KEY(room,slug,voter))`,
  "CREATE INDEX IF NOT EXISTS im_group_expiry ON im_groups(expires)"
];
export type GroupRound={slug:string;total:number;mine:boolean;stats:null|{before:number[];after:number[];changed:number}};
export type Group={expires:string;unlock:string;host:boolean;rounds:GroupRound[]};
const keyOK=(s:unknown)=>typeof s==="string"&&/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(s);
const pickOK=(n:unknown)=>typeof n==="number"&&[0,1,2].includes(n);
const valid=(s:unknown):s is string=>typeof s==="string"&&Object.hasOwn(turns,s);
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
const fail=(error="Check your group details.",status=400)=>reply({error},status);

export async function groups(query:Store["query"],input:Record<string,unknown>,now:number,digest:(s:string)=>string){
  const {kind,id,key,manager,slug,next,first,second}=input;
  const iso=(hours:number)=>new Date(now+hours*3600000).toISOString();
  const admin=keyOK(manager)?digest("group-manager:"+manager):"";
  if(kind==="group.create"){
    if(!admin||!valid(slug)||!valid(next)||slug===next)return fail();
    const token=randomBytes(24).toString("base64url");
    await query("INSERT INTO im_groups(id,manager,expires,first_slug,next_slug,unlock_at) VALUES(?,?,?,?,?,?)",
      [digest("room:"+token),admin,iso(168),slug,next,iso(48)]);
    return reply({id:token,expires:iso(168)});
  }
  if(typeof id!=="string"||!/^[a-zA-Z0-9_-]{32}$/.test(id))return fail();
  const room=digest("room:"+id);
  const [row]=await query("SELECT * FROM im_groups WHERE id=? AND expires>?",[room,iso(0)]);
  if(!row)return fail("This private challenge has expired or been closed.",404);
  const host=row.manager===admin;
  if(kind==="group.close"||kind==="group.unlock"){
    if(!host)return fail("Only the organiser can do that.",403);
    if(kind==="group.close"){
      await query("DELETE FROM im_groups WHERE id=? AND manager=?",[room,admin]);
      return reply({});
    }
    row.unlock_at=iso(0);
    await query("UPDATE im_groups SET unlock_at=? WHERE id=? AND manager=?",[iso(0),room,admin]);
  }
  if(!["group.unlock","group.submit","group.read","group.withdraw"].includes(String(kind)))return fail();
  const open=String(row.unlock_at)<=iso(0);
  const voter=(question:string)=>keyOK(key)?digest("group-reply:"+room+":"+question+":"+key):"";
  if(kind==="group.submit"||kind==="group.withdraw"){
    if(!valid(slug)||!voter(slug)||(slug!==row.first_slug&&slug!==row.next_slug))return fail();
    if(slug===row.next_slug&&!open)return fail("The second round hasn’t opened yet.",409);
    if(kind==="group.submit"){
      if(!pickOK(first)||!pickOK(second))return fail();
      const added=await query(`INSERT INTO im_group_votes(room,slug,voter,initial_pick,final_pick)
        VALUES(?,?,?,?,?) ON CONFLICT(room,slug,voter) DO NOTHING RETURNING slug`,
        [room,slug,voter(slug),String(first),String(second)]);
      if(!added.length)return fail("You already submitted this round. Refresh to see the group results.",409);
    }else await query("DELETE FROM im_group_votes WHERE room=? AND slug=? AND voter=?",[room,slug,voter(slug)]);
  }
  const rounds:GroupRound[]=[];
  for(const question of [String(row.first_slug),String(row.next_slug)]){
    const cells=await query(`SELECT initial_pick,final_pick,COUNT(*) AS n,
      MAX(CASE WHEN voter=? THEN 1 ELSE 0 END) AS mine FROM im_group_votes
      WHERE room=? AND slug=? GROUP BY initial_pick,final_pick`,[voter(question),room,question]);
    let total=0,changed=0;
    const before=[0,0,0],after=[0,0,0];
    for(const cell of cells){
      const n=Number(cell.n);
      before[Number(cell.initial_pick)]+=n;after[Number(cell.final_pick)]+=n;
      total+=n;if(cell.initial_pick!==cell.final_pick)changed+=n;
    }
    const mine=cells.some(c=>Number(c.mine)===1);
    rounds.push({slug:question,total,mine,stats:total>=5&&(mine||host)?{before,after,changed}:null});
  }
  return reply({expires:String(row.expires),unlock:String(row.unlock_at),host,rounds} satisfies Group);
}
