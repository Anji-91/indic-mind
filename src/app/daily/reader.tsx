"use client";
import { useEffect, useState } from "react";
import { Prompt } from "../guide";

type Entry={verse:string;title:string;prompt:string;text:string};
export default function DailyReader({entries,translator,url}:{entries:Entry[];translator:string;url:string}){
  const [drafting,setDrafting]=useState(false);
  const [today,setToday]=useState<number|null>(null);
  const [selected,setSelected]=useState<number|null>(null);
  useEffect(()=>{
    if(drafting)return;
    function refresh(){
    const now=new Date();
    const date=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    const day=Math.floor((date-Date.UTC(2026,11,17))/86400000);
    setToday(((day%entries.length)+entries.length)%entries.length);
    }
    refresh();
    const timer=setInterval(refresh,30000);
    return ()=>clearInterval(timer);
  },[entries.length,drafting]);
  const i=selected??today;
  if(i===null)return <main className="im"><article className="im-reader">Finding today’s reading…</article></main>;
  const item=entries[i];
  const citation="Dhammapada "+item.verse;
  return <main className="im"><article className="im-reader">
    <div className="im-label">{today===i?"Today’s practice":"Practice archive"} · {i+1} of {entries.length}</div>
    <h1>{item.title}</h1>
    <p>{item.text}</p>
    <small><a href={url}>{citation} · Translated by {translator} ↗</a></small>
    <Prompt key={i} onDraft={setDrafting} question={item.prompt} prompt={item.prompt} citations={[citation]}/>
    <small>365 daily readings from a historical translation. Reflection questions recur so you can practise them with different verses. Save or clear your draft to change days.</small>
    <div className="day-picker">
      <label>Browse all days
        <select disabled={drafting} value={i} onChange={e=>setSelected(Number(e.target.value))}>
          {entries.map((entry,index)=><option key={entry.verse} value={index}>{index+1}. {entry.title}</option>)}
        </select>
      </label>
      {today!==i && <button className="im-btn" disabled={drafting} onClick={()=>setSelected(null)}>Today</button>}
    </div>
    <a className="im-next" href="/dilemma/">Play the Daily Dilemma →</a>
    <a className="im-next" href="/reflect/">Revisit your notes →</a>
    <a className="im-next" href="/paths/">Compare two perspectives on an everyday question →</a>
  </article></main>
}
