"use client";

import { useRef, useState } from "react";
import { experiments, household, type Story } from "@/data/lab";
import { Icon } from "../guide";
import { KnowledgeCheck } from "../learn/course";
import { SaveNote } from "./journal";

const money = (value:number) => "₹"+value.toLocaleString("en-IN");
const steps = ["First instinct","New evidence","Reflection"];

function Experiment({path}: {path: Story["path"]}) {
  const [pay,setPay] = useState(30000);
  const [metric,setMetric] = useState(0);
  if(path==="decisions"){
    const {monthly,left,extraMonths} = household(pay);
    return <section className="lab-test">
      <h3>What if you negotiated?</h3>
      <p>Try a different salary for the same six months. Assume constant costs and no other income.</p>
      <label htmlFor="pay">Monthly pay <strong>{money(pay)}</strong></label>
      <input id="pay" type="range" min="25000" max="60000" step="1000" value={pay}
        aria-valuetext={money(pay)} onChange={e=>setPay(Number(e.target.value))}/>
      <div className="lab-ticks"><span>₹25,000</span><button onClick={()=>setPay(30000)}>Reset offer</button><span>₹60,000</span></div>
      <div aria-live="polite">
        <div className="lab-amounts"><div>{monthly>=0?"Monthly gap":"Monthly surplus"}<b>{money(Math.abs(monthly))}</b></div>
          <div>Left after six months<b>{money(left)}</b></div></div>
        <div className="lab-savings">Savings over six months</div>
        <div className="lab-timeline" aria-hidden="true">
          {Array.from({length:7},(_,i)=><div key={i}>
            <div style={{height:((120000-monthly*i)/210000)*100+"%"}} title={money(120000-monthly*i)}/>
            <span>{i===0?"Today":"M"+i}</span>
          </div>)}
        </div>
        <p>If pay stops then, {left===0?"your savings are gone.":<>you can cover <strong>{extraMonths===0?"less than one more month":extraMonths===1?"one more full month":extraMonths+" more full months"}</strong> of essentials.</>}</p>
      </div>
    </section>;
  }
  const options = experiments[path];
  return <section className="lab-test">
    <h3>{path==="systems"?"Try a rule for next week":"Choose a measure of progress"}</h3>
    {options.map(([label],i)=><button className="lab-metric" key={label} aria-pressed={metric===i} onClick={()=>setMetric(i)}>{label}</button>)}
    <p aria-live="polite">{options[metric][1]}</p>
  </section>;
}

type Link = {slug:string;title:string};
export function Simulator({story:s,readings,next,perspective}:{story:Story;readings:Link[];next:Link;perspective:{title:string;names:string}}) {
  const [first,setFirst] = useState<number>();
  const [last,setLast] = useState<number>();
  const [note,setNote] = useState("");
  const [copy,setCopy] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const step = first===undefined?0:last===undefined?1:2;
  const initial = first===undefined?undefined:s.opening[first];
  const final = last===undefined?undefined:s.final[last];
  function move(start?:number,end?:number) {
    setFirst(start);
    setLast(end);
    requestAnimationFrame(()=>{
      const heading = panel.current?.querySelector("h2");
      heading?.focus({preventScroll:true});
      panel.current?.scrollIntoView({block:"start",behavior:"instant"});
    });
  }
  async function share(){
    const url = location.origin+location.pathname;
    try {await navigator.clipboard.writeText(url);setCopy("Story link copied. Your answers stay private.")}
    catch {setCopy("Copy this story link · "+url)}
  }
  return <>
    <nav className="lab-top" aria-label="Decision lab">
      <a className="lab-link" href="/lab/">← All stories</a>
      <button onClick={share}>Copy story link</button>
    </nav>
    <div role="status" className="lab-copy">{copy}</div>
    <div className="lab-spread">
      <header>
        <img width="800" height="320" src={"/art-v1/"+s.path+".webp"} alt=""/>
        <div className="im-label"><span/>Decision lab · {s.name}</div>
        <h1>{s.title}</h1>
        <p>{s.scene}</p>
        <small>Fictional scenario · No account needed</small>
      </header>
      <div ref={panel} className="lab-panel">
        <ol aria-label="Story progress">{steps.map((label,i)=>
          <li key={label} className={step>=i?"reached":""} aria-current={step===i?"step":undefined}>{i+1} · {label}</li>
        )}</ol>
        {initial && <div className="lab-history">
          <span>First choice</span><strong>{initial.action}</strong>
          {final && <><span>After the new evidence</span><strong>{final.action}</strong></>}
        </div>}
        {final ? <>
          <h2 tabIndex={-1}>What your choice means</h2>
          <p>{final.response}</p>
          <details>
            <summary>Compare the other choices</summary>
            {s.final.filter(o=>o!==final).map(o=><p key={o.action}><strong>{o.action}</strong><br/>{o.response}</p>)}
          </details>
          <section className="lab-test"><h3>{s.principle}</h3><p>{s.insight}</p></section>
          <button className="lab-back" onClick={()=>move(first)}>← Revisit the evidence</button>
          <KnowledgeCheck check={s.check}/>
          <section className="lab-note">
            <div className="im-label">Take it into your life</div>
            <label>{s.prompt}
              <textarea rows={3} placeholder="Add a thought of your own (optional)" value={note} onChange={e=>setNote(e.target.value)}/>
            </label>
            <SaveNote question={s.title} source={s.name}
              text={["First choice · "+initial!.action,"New evidence · "+s.news,"Final choice · "+final.action,s.prompt,note.trim()].filter(Boolean).join("\n\n")}/>
          </section>
          <h3>Explore the ideas</h3>
          {readings.map(r=><a className="im-next" key={r.slug} href={"/learn/"+r.slug+"/"}>{r.title}<Icon name="arrow"/></a>)}
          <a className="im-next" href={"/wisdom/"+s.reading+"/"}><div><small>{perspective.names}</small>{perspective.title}</div><Icon name="arrow"/></a>
          <a className="im-next" href="/lab/#my-decision">Work through my own decision <Icon name="arrow"/></a>
          <a className="lab-next" href={"/lab/"+next.slug+"/"}><small>Next story</small>{next.title} →</a>
          <button className="lab-back" onClick={()=>{if(!note.trim()||confirm("Restart and clear your draft? Saved notes will stay.")){setNote("");move()}}}>Play again</button>
        </> : <>
          {initial ? <>
            <h2 tabIndex={-1}>The picture changes.</h2>
            <p>{initial.response}</p>
            <p><strong>{s.news}</strong></p>
            <Experiment path={s.path}/>
            <h3>What would you do now?</h3>
          </> : <>
            <h2 tabIndex={-1}>What’s your first move?</h2>
            <p className="lab-intro">You can rethink it when new facts arrive.</p>
          </>}
          <div className="lab-options">
            {(initial?s.final:s.opening).map((o,i)=>
              <button key={o.action} onClick={()=>initial?move(first,i):move(i)}>
                <span>{String.fromCharCode(65+i)}</span>{o.action}<Icon name="arrow"/>
              </button>)}
          </div>
          {initial && <button className="lab-back" onClick={()=>move()}>← Change first choice</button>}
        </>}
      </div>
    </div>
  </>;
}
