// A bounded list prevents URLs, arbitrary text and private invite keys entering analytics.
export const sourceCode=/^(direct|friend|group|card|whatsapp|linkedin|instagram|youtube|newsletter|alumni|club|campus|creator|reel|partner)\d{0,3}$/;
export function sourceFor(path:string,search:string,hash:string){
  const params=new URLSearchParams(search);
  const tag=(params.get("src")??params.get("utm_source")??"").toLowerCase();
  if(sourceCode.test(tag))return tag;
  if(hash&&path.startsWith("/groups"))return "group";
  if(hash&&path.startsWith("/challenge"))return "friend";
  return "direct";
}
export type Totals={visitors:number;players:number;repeat:number;week:number;eligible:number;returned:number};
export type Reach={all:Totals;india:Totals;sources:(Totals&{source:string})[]};
export function reach(rows:Record<string,unknown>[],now:number):Reach{
  const empty=():Totals=>({visitors:0,players:0,repeat:0,week:0,eligible:0,returned:0});
  const all=empty(),india=empty(),sources=new Map<string,Totals>();
  const day=Math.floor((now+19800000)/86400000);
  const serial=(date:unknown)=>Date.parse(String(date))/86400000;
  function add(total:Totals,row:Record<string,unknown>){
    total.visitors++;
    if(!row.first_day)return;
    total.players++;
    if(row.second_day)total.repeat++;
    if(day-serial(row.last_day)<7)total.week++;
    // Exclude a still-in-progress seventh follow-up day.
    if(day-serial(row.first_day)>7){
      total.eligible++;
      if(row.second_day&&serial(row.second_day)-serial(row.first_day)<=7)total.returned++;
    }
  }
  for(const row of rows){
    add(all,row);
    if(row.region==="in")add(india,row);
    const name=String(row.source??"unknown");
    if(!sources.has(name))sources.set(name,empty());
    add(sources.get(name)!,row);
  }
  return {all,india,sources:Array.from(sources,([source,stats])=>({source,...stats})).sort((a,b)=>b.players-a.players)};
}
