"use client";
import {useState} from "react";
import {message,send} from "../community/service";
import {turns} from "@/lib/dilemma";

type Poll={total:number;mine:boolean;stats:null|{before:number[];after:number[];changed:number}};
export function Compare({slug,first,second,labels}:{slug:string;first:number;second:number;labels:string[]}){
  const [poll,set]=useState<Poll>();
  const [error,warn]=useState("");
  const [busy,wait]=useState(false);
  async function submit(action:string){
    wait(true);warn("");
    try{
      const name="indic:ballot:"+slug;
      let key:string|null=null;
      try{key=localStorage.getItem(name)}catch{}
      if(!key&&action==="vote"){
        key=crypto.randomUUID();
        localStorage.setItem(name,key);
      }
      const result=await send<Poll>({kind:"social."+action,slug,key,...(action==="vote"?{first,second}:{})});
      set(result);
      if(action==="withdraw")localStorage.removeItem(name);
    }catch(e){warn(message(e))}
    finally{wait(false)}
  }
  const stats=poll?.stats;
  const percent=(n:number)=>Math.round(n*100/poll!.total)+"%";
  return <section className="poll">
    <div className="im-label">Community vote · Last 90 days</div>
    <h3>Did others change their minds?</h3>
    {poll&&<div role="status"><p>{poll.total} {poll.total===1?"vote":"votes"} · {stats?percent(stats.changed)+" switched after the new detail.":"The split appears after five votes."}</p>
      {stats&&labels.map((label,i)=><div className="tally" key={label}>
        <b>{label}</b>
        {[stats.before[i],stats.after[i]].map((n,j)=><div key={j}><span>{j?"Final":"First"}</span><span className="track"><i style={{width:percent(n)}}/></span><strong>{percent(n)}</strong></div>)}
      </div>)}
    </div>}
    <small>Adding your vote sends both choices and a random code for this dilemma. One vote per browser while the code is saved. These are voluntary responses.</small>
    <div className="round-actions">
      <button disabled={busy} className="im-btn outline" onClick={()=>void submit("vote")}>{poll?.mine?"Update my vote":"Add my vote"}</button>
      <button disabled={busy} className="pilot-link" onClick={()=>void submit("poll")}>{poll?"Refresh results":"See results without voting"}</button>
      {poll?.mine&&<button disabled={busy} className="pilot-link" onClick={()=>void submit("withdraw")}>Withdraw my vote</button>}
    </div>
    {busy&&<small role="status">Checking votes…</small>}{error&&<p role="alert">{error}</p>}
  </section>
}

export function Counterpoint({slug,second,data}:{slug:string;second:number;data:typeof import("@/data/wisdom") & typeof import("@/data/arguments")}){
  const [id,a,b]=data.argumentsFor[slug];
  const person=data.thinkers[id];
  return <>
    <section className="counter">
      <div className="im-label">{second===2?"What your alternative needs to address":"The case for the other side"}</div>
      {turns[slug].choices.map((label,i)=>i!==second&&<div key={label}><h3>{label}</h3><p>{i?b:a}</p></div>)}
    </section>
    <div className="lens"><div className="im-label">An Indian perspective · Our reading</div>
      <p>{data.lenses[id]}</p>
      <a href={data.profile(id)}>{person.name} →</a> · <a className="source-link" href={person.source}>Source ↗</a>
    </div>
  </>
}
