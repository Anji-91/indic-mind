"use client";
import {useEffect,useState} from "react";
import {parseSaved,storageKey,turns,dueForReview,indiaIndex,type SavedRound} from "@/lib/dilemma";
import {weeklySummary} from "@/lib/summary";
import ResultCard from "../result-card";
import {Follow} from "../follow";
import {autoKey} from "@/lib/round-clock";

export function History({items}:{items:{slug:string;title:string;topic:string}[]}){
  const [rounds,set]=useState<SavedRound[]>(),[error,warn]=useState("");
  const [day,today]=useState(0);
  const [auto,setAuto]=useState(false);
  useEffect(()=>{
    function read(){
      today(indiaIndex());
      try{
        setAuto(localStorage.getItem(autoKey)==="yes");
        set(parseSaved(localStorage.getItem(storageKey)).reverse());
      }catch{warn("Unable to open this browser’s saved rounds.")}
    }
    read();window.addEventListener("storage",read);window.addEventListener("pageshow",read);
    return ()=>{window.removeEventListener("storage",read);window.removeEventListener("pageshow",read)};
  },[]);
  if(error)return <p role="alert">{error}</p>;
  if(!rounds)return <p role="status">Opening your history…</p>;
  const setting=<label className="auto-round"><input type="checkbox" checked={auto} onChange={e=>{
    try{
      if(e.target.checked)localStorage.setItem(autoKey,"yes");else localStorage.removeItem(autoKey);
      setAuto(e.target.checked);
    }catch{warn("Unable to change this browser’s settings.")}
  }}/>Save future new dilemmas automatically on this browser</label>;
  if(!rounds.length)return <section className="sheet">
    <h2>Your first round starts here</h2><p>Make a choice, read a new detail and choose again. Select “Save for review” to add the round here.</p>
    {setting}
    <a className="im-btn" href="/dilemma/">Play the daily dilemma →</a></section>;
  function remove(slug?:string){
    if(!window.confirm(slug?"Remove this round and its reviews?":"Remove all saved rounds and reviews? This won’t withdraw public votes."))return;
    try{
      const remaining=parseSaved(localStorage.getItem(storageKey)).filter(r=>slug&&r.slug!==slug);
      if(remaining.length)localStorage.setItem(storageKey,JSON.stringify(remaining));
      else localStorage.removeItem(storageKey);
      set(remaining.reverse());
    }catch{warn("Unable to remove saved rounds.")}
  }
  const find=(r:SavedRound)=>items.find(i=>i.slug===r.slug)!;
  const changes=(list:SavedRound[])=>list.filter(r=>r.first!==r.second).length;
  const week=weeklySummary(rounds,day);
  const practice=week.days.filter(Boolean).length;
  const due=rounds.filter(r=>dueForReview(r,day)).length;
  return <>
    {setting}
    <div className="score"><div className="im-label">Since you started saving</div>
      <h2>You changed your choice in {changes(rounds)} of {rounds.length} {rounds.length===1?"round":"rounds"}.</h2>
      <p>You chose a third option {rounds.filter(r=>r.second===2).length} times after the new detail. A change can mean many things. Which fact mattered most?</p>
      <a href="/dilemma/" className="im-btn">{due?due+" due for review":"Play another round"} →</a>
    </div>
    <section className="sheet week-summary">
      <div className="im-label">Last seven days · IST</div>
      <h2>{practice} {practice===1?"day":"days"} of practice</h2>
      <div className="week-strip">{week.days.map((n,i)=><div key={i} data-played={n>0}>
        <span>{new Date(Date.UTC(2026,11,17+day-6+i)).toLocaleDateString("en-GB",{timeZone:"UTC",day:"numeric",month:"short"}).replace("Sept","Sep").replace(/\s/,"\n")}</span><b>{n}</b></div>)}</div>
      <p>{week.played?"You changed your mind in "+week.changed+" of "+week.played+(week.played===1?" saved round.":" saved rounds."):"Save a new round to start this week’s summary."}</p>
      {week.played>0&&<ResultCard played={week.played} changed={week.changed}/>}
      <Follow/>
    </section>
    <section className="sheet"><h2>Changes by topic</h2>
      {Array.from(new Set(items.map(i=>i.topic))).map(topic=>{
        const group=rounds.filter(r=>find(r).topic===topic);
        return <div className="pattern" key={topic}><span>{topic}</span><span className="track"><i style={{width:group.length?100*changes(group)/group.length+"%":"0"}}/></span>
          <b>{group.length?changes(group)+" / "+group.length:"—"}</b></div>
      })}
      <small>These counts describe your saved choices. They don’t measure personality or decision quality.</small>
    </section>
    <div className="spread"><h2>Saved rounds</h2><button className="pilot-link" onClick={()=>remove()}>Clear history</button></div>
    {rounds.map(r=>{
      const choices=[...turns[r.slug].choices,"Another option"];
      return <article className="sheet" key={r.slug}>
        <div className="im-label">{find(r).topic} · {day===r.day?"Today":new Date(Date.UTC(2026,11,17+r.day)).toLocaleDateString("en-IN",{timeZone:"UTC"})}</div>
        <h3>{find(r).title}</h3><p>{choices[r.first]} → {choices[r.second]}</p>
        <div className="spread"><a href={"/dilemma/#"+r.slug}>Revisit →</a><button className="pilot-link" onClick={()=>remove(r.slug)}>Remove round</button></div>
      </article>
    })}
  </>
}
