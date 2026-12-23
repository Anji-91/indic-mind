"use client";

import {useEffect,useRef,useState} from "react";
import type {Lesson} from "@/data/wisdom";
import {storageKey,dailySlug,indiaIndex,turns,dueForReview,parseSaved,viewToRecall,type SavedRound} from "@/lib/dilemma";
import {countCompletion} from "../pilot";
import {Compare,Counterpoint} from "./compare";
import {Icon} from "../guide";


type Brief=Pick<Lesson,"slug"|"title"|"scene"|"topic">;
type Catalog=typeof import("@/data/wisdom") & typeof import("@/data/arguments");
function useCatalog(needed:boolean){
  const [data,setData]=useState<Catalog>();
  const [failed,setFailed]=useState(false);
  function load(){
    setFailed(false);
    Promise.all([import("@/data/wisdom"),import("@/data/arguments")])
      .then(([wisdom,argumentsData])=>setData({...wisdom,...argumentsData})).catch(()=>setFailed(true));
  }
  useEffect(()=>{if(needed&&!data)load()},[needed,data]);
  const status=failed?<button className="pilot-link" onClick={load}>Retry loading perspectives</button>:<p role="status">Loading perspectives…</p>;
  return {data,status};
}
const options=(slug:string)=>[...turns[slug].choices,"I need another option"];
import {autoKey} from "@/lib/round-clock";

function Recall({round,finish}:{round:SavedRound;finish:()=>void}){
  const [pick,setPick]=useState<number|null>(null);
  const {data,status}=useCatalog(true);
  if(!data)return status;
  const {lessons,thinkers,profile}=data;
  const item=lessons.find(p=>p.slug===round.slug)!;
  const correct=viewToRecall(round);
  const person=thinkers[item.views[correct][0]];
  return <section className="recall">
    <div className="im-label">From your saved rounds · {round.review===0?"First review":"Second review"}</div>
    <h2>Whose perspective was this?</h2>
    <p>{item.views[correct][1]}</p>
    {pick===null?<div className="round-actions">
      {item.views.map(([id],i)=><button key={id} className="im-btn outline" onClick={()=>{
        setPick(i);finish();
      }}>{thinkers[id].name}</button>)}
    </div>:<div role="status">
      <strong>{pick===correct?"You remembered it.":"This was our reading of "+person.name+"."}</strong>
      <p><a href={profile(item.views[correct][0])}>{person.name} →</a> {person.argument}</p>
      <small>Last time you chose “{options(item.slug)[round.second]}”. Would you still choose it?</small>
    </div>}
  </section>
}

function Share({slug}:{slug:string}){
  const [copied,setCopied]=useState("");
  async function copy(){
    const link=location.origin+"/dilemma/#"+slug;
    try{await navigator.clipboard.writeText(link);setCopied("Link copied. Your choices stay private.")}
    catch{setCopied(link)}
  }
  return <><button className="im-btn outline" onClick={copy}>Copy dilemma link</button>
    {copied&&<small role="status">{copied}</small>}</>
}

function Perspectives({data,slug}:{data:Catalog;slug:string}){
  const {lessons,thinkers,profile,lesson}=data;
  const item=lessons.find(p=>p.slug===slug)!;
  return <>
      <small>Two modern interpretations. Neither thinker is grading your choice.</small>
      <div className="voices">{item.views.map(([id,view])=><article key={id}>
        <a href={profile(id)}>{thinkers[id].name} →</a>
        <p>{view}</p><a className="source-link" href={thinkers[id].source}>Read the source ↗</a>
      </article>)}</div>
      <div className="round-reflect"><div className="im-label">Think it through</div>
        <p>{item.prompt}</p><a href={lesson(lessons.indexOf(item))}>Write a private reflection →</a>
      </div>
  </>
}

function Round({slug,day,saved,save,lessons}:{lessons:Brief[];slug:string;day:number;saved?:SavedRound;save:(round:SavedRound)=>void}){
  const item=lessons.find(p=>p.slug===slug)!;
  const [first,choose]=useState<number|null>(null);
  const [second,reconsider]=useState<number|null>(null);
  const [auto,setAuto]=useState(false);
  const [autoError,warn]=useState(false);
  useEffect(()=>{
    function sync(){try{setAuto(localStorage.getItem(autoKey)==="yes")}catch{}}
    sync();window.addEventListener("storage",sync);window.addEventListener("pageshow",sync);
    return ()=>{window.removeEventListener("storage",sync);window.removeEventListener("pageshow",sync)};
  },[]);
  const {data,status}=useCatalog(first!==null);
  const anchor=useRef<HTMLHeadingElement>(null);
  const steps=["First instinct","New information","Compare choices"];
  const step=first===null?0:second===null?1:2;
  const labels=options(slug);
  const turn=turns[slug];
  function move(action:()=>void){
    action();
    requestAnimationFrame(()=>{
      anchor.current?.focus({preventScroll:true});
      anchor.current?.scrollIntoView({block:"nearest"});
    });
  }
  return <section className="play">
    <div className="round-top"><span className="im-label">{item.topic}</span>
      <span>{step+1} / 3 · {steps[step]}</span></div>
    <div className="round-steps" aria-hidden="true">{steps.map((label,i)=><span key={label} className={step>=i?"filled":""}/>)}</div>
    <h2 ref={anchor} tabIndex={-1}>{item.title}</h2>
    <p>{item.scene}</p>
    {first!==null&&<>
      <div className="choice-log">First choice <b>{labels[first]}</b></div>
      <div className="twist"><strong>One more detail</strong><p>{turn.twist}</p></div>
    </>}
    {second===null?<div className="round-options">
      <h3>{first===null?"What would you do?":"What would you do now?"}</h3>
      {labels.map((answer,i)=><button key={step+"-"+i} onClick={()=>move(()=>{
          if(first===null)choose(i);
          else{
            reconsider(i);countCompletion();
            try{
              if(auto&&localStorage.getItem(autoKey)==="yes"&&!saved)save({slug,day,first,second:i,review:0});
            }catch{warn(true)}
          }
        })}>
        <span>{["A","B","C"][i]}</span>{answer}<Icon name="arrow"/>
      </button>)}
    </div>:<>
      <div className="choice-log">Second choice <b>{labels[second]}</b></div>
      <h3>{first===second?"You held your position.":"You reconsidered."}</h3>
      <p>{second===2?"What third option could respect both concerns?":first===second?"Which fact would have been enough to change your mind?":"Which assumption did the new detail overturn?"}</p>
      {data&&<Counterpoint data={data} slug={slug} second={second}/>}
      {first!==null&&<Compare slug={slug} first={first} second={second} labels={labels}/>}
      <h3>Keep this round</h3>
      <label className="auto-round"><input type="checkbox" checked={auto} onChange={e=>{
        try{
          if(e.target.checked)localStorage.setItem(autoKey,"yes");else localStorage.removeItem(autoKey);
          setAuto(e.target.checked);warn(false);
          if(e.target.checked&&!saved&&first!==null)save({slug,day,first,second,review:0});
        }catch{warn(true)}
      }}/>Save this and future new dilemmas automatically on this browser</label>
      {autoError&&<p role="alert">Check browser storage to enable saving.</p>}
      <div className="round-actions">
        {first!==null&&(!saved||saved.first!==first||saved.second!==second)&&
          <button className="im-btn" onClick={()=>save({slug,day,first,second,review:0})}>{saved?"Replace saved round":"Save for review"}</button>}
        <a href="/profile/">My patterns →</a>
      </div>
      <small role="status">{saved&&saved.first===first&&saved.second===second?
        "Saved on this browser. "+(saved.review===2?"Both reviews complete.":saved.review===1?"Return for the second review on day seven or later.":"Come back tomorrow for a memory check."):
        "Saving keeps both choices in this browser and schedules two memory checks, after one and seven days."}</small>
      <div className="round-actions"><Share slug={slug}/><a href="/challenge/">Challenge a friend →</a></div>
      {slug===dailySlug(day)&&<p><a href="/community/" onClick={()=>{
        try{sessionStorage.setItem("indic:discuss",JSON.stringify({slug,day,first,second}))}catch{}
      }}>Take my choices to the discussion →</a> Publish only if you want to.</p>}
      {data?<Perspectives data={data} slug={slug}/>:status}
      <p><a href="/workbook/">Practise a difficult conversation for free →</a></p>
    </>}
    <div className="round-bottom">
      {first!==null&&<button className="pilot-link" onClick={()=>move(()=>{choose(null);reconsider(null)})}>Start over</button>}
      {second!==null&&<a href={"#"+lessons[(lessons.indexOf(item)+1)%lessons.length].slug}>Another dilemma →</a>}
    </div>
  </section>
}

export function DailyDilemma({lessons}:{lessons:Brief[]}){
  const find=(slug:string)=>lessons.find(item=>item.slug===slug)!;
  const [day,setDay]=useState<number|null>(null);
  const [active,setActive]=useState("");
  const [saved,setSaved]=useState<SavedRound[]>([]);
  const [error,setError]=useState("");
  const [review,setReview]=useState<SavedRound>();
  const [confirm,setConfirm]=useState(false);
  const start=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    function read(){
      try{
        const rounds=parseSaved(localStorage.getItem(storageKey));
        setSaved(rounds);
        setReview(rounds.find(r=>dueForReview(r,indiaIndex())));
      }catch{setError("Saved rounds are unavailable. You can still play without saving.")}
    }
    function select(){
      const slug=location.hash.slice(1);
      setActive(Object.hasOwn(turns,slug)?slug:dailySlug(indiaIndex()));
    }
    function navigate(){
      select();
      start.current?.scrollIntoView({block:"start"});
    }
    read();select();setDay(indiaIndex());
    const timer=setInterval(()=>setDay(indiaIndex()),30000);
    window.addEventListener("storage",read);
    window.addEventListener("hashchange",navigate);
    return ()=>{
      clearInterval(timer);
      window.removeEventListener("storage",read);
      window.removeEventListener("hashchange",navigate);
    };
  },[]);
  function write(next:SavedRound[]){
    try{
      if(next.length)localStorage.setItem(storageKey,JSON.stringify(next));
      else localStorage.removeItem(storageKey);
      setSaved(next);setError("");
    }catch{setError("Couldn’t save changes in this browser. You can keep playing.")}
  }
  if(day===null||!active)return <Opening lessons={lessons}/>;
  const today=dailySlug(day);
  const pending=saved.filter(r=>dueForReview(r,day)&&r.slug!==review?.slug);
  return <div className="round-wrap">
    <Heading/>
    {review&&<Recall key={review.slug+review.review} round={review} finish={()=>{
      write(saved.map(r=>r.slug===review.slug?{...r,review:r.review+1,lastReview:day}:r));
    }}/>}
    {pending.length>0&&<button className="pilot-link" onClick={()=>setReview(pending[0])}>Review another saved round ({pending.length})</button>}
    {error&&<p role="alert">{error}</p>}
    <div ref={start} className="round-picker">
      <label>Choose a dilemma<select value={active} onChange={e=>{location.hash=e.target.value}}>
        {lessons.map(p=><option key={p.slug} value={p.slug}>{p.slug===today?"Today · ":""}{p.title}</option>)}
      </select></label>
      {active!==today&&<a href={"#"+today}>Today’s round →</a>}
    </div>
    <Round lessons={lessons} key={active} slug={active} day={day} saved={saved.find(r=>r.slug===active)} save={r=>write([...saved.filter(x=>x.slug!==active),r])}/>
    <aside className="tomorrow"><div className="im-label">Tomorrow’s dilemma</div><h2>{find(dailySlug(day+1)).title}</h2>
      <a href="/daily/">Read today’s Dhammapada verse →</a>
    </aside>
    {saved.length>0&&<details className="round-history">
      <summary>My saved rounds ({saved.length})</summary>
      {[...saved].reverse().map(r=><div key={r.slug}>
        <a href={"#"+r.slug}>{find(r.slug).title}</a>
        <p>{options(r.slug)[r.first]} → {options(r.slug)[r.second]}</p>
        <small>{r.review===2?"Reviews complete":dueForReview(r,day)?"Ready to review":"Review scheduled"} · {r.review}/2</small>
      </div>)}
      {confirm?<div className="round-actions"><button className="im-btn" onClick={()=>{write([]);setReview(undefined);setConfirm(false)}}>Clear all saved choices</button><button className="pilot-link" onClick={()=>setConfirm(false)}>Cancel</button></div>:
      <button className="pilot-link" onClick={()=>setConfirm(true)}>Clear saved rounds</button>}
    </details>}
  </div>
}

function Heading(){
  return (
    <header className="round-head">
      <div className="im-label">Free · Two minutes · Changes at midnight IST</div>
      <h1>The Daily Dilemma</h1>
      <p>Choose once. Learn one new fact. See if you choose differently.</p>
    </header>
  );
}

// The initial HTML carries the question list. Select locally before React loads,
// including for shared #slug links, without a per-request server render.
const previewScript=`(()=>{
  const picker=document.getElementById("opening-list");
  const day=Math.floor((Date.now()+19800000-Date.UTC(2026,11,17))/86400000);
  const n=picker.length;
  picker.value=location.hash.slice(1);
  if(picker.selectedIndex<0)picker.selectedIndex=((day*37+7)%n+n)%n;
  const item=picker.selectedOptions[0];
  for(const id of ["topic","title","scene"]){
    document.getElementById("opening-"+id).textContent=id==="title"?item.text:item.dataset[id];
  }
})()`;
function Opening({lessons}:{lessons:Brief[]}){
  return <div className="round-wrap">
    <Heading/>
    <div className="round-picker">
      <label>Choose a dilemma<select id="opening-list" disabled>
        {lessons.map(p=><option key={p.slug} value={p.slug} data-topic={p.topic} data-scene={p.scene}>{p.title}</option>)}
      </select></label>
    </div>
    <section className="play">
      <div className="round-top"><span className="im-label" id="opening-topic" suppressHydrationWarning>Today’s question</span>
        <span>1 / 3 · First instinct</span></div>
      <div className="round-steps" aria-hidden="true"><span className="filled"/><span/><span/></div>
      <h2 id="opening-title" suppressHydrationWarning>What would you do?</h2>
      <p id="opening-scene" suppressHydrationWarning>Consider your first instinct.</p>
      <script dangerouslySetInnerHTML={{__html:previewScript}}/>
      <small role="status">Loading choices…</small>
      <noscript>Enable JavaScript to play or <a href="/paths/">browse the readings</a>.</noscript>
    </section>
  </div>
}
