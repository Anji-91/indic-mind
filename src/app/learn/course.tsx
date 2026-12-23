"use client";

import type { Check, paths, Syllabus } from "@/data/curriculum";
import { useState } from "react";
import { Icon } from "../guide";
import { useProgress } from "../progress";

const storageKey = "indic-mind:course:v1";
const url = (slug: string) => "/learn/" + slug + "/";

export function Start({items}: {items: Syllabus}) {
  const {done} = useProgress(items, storageKey);
  return <StartLink items={items} done={done}/>;
}

function StartLink({items, done}: {items: Syllabus; done: string[]}) {
  const next = items.find(t => !done.includes(t.slug));
  return <a href={next ? url(next.slug) : "/learn/"} className="im-btn">
    {!next ? "Review lessons" : done.length ? "Keep learning" : "Start learning"} <Icon name="arrow"/>
  </a>;
}

export function Curriculum({items, groups}: {items: Syllabus; groups: typeof paths}) {
  const {done, toggle, error} = useProgress(items, storageKey);
  return <>
    <div className="course-summary">
      <StartLink items={items} done={done}/>
      <div role="status">
        {error ? "Storage unavailable. All lessons are still open." :
          <>{done.length} of {items.length} complete · Progress stays in this browser</>}
      </div>
      {!!done.length && <button className="pilot-link" onClick={()=>{
        if (window.confirm("Clear these lesson marks? Your notes and philosophy progress will stay.")) toggle();
      }}>Reset progress</button>}
    </div>
    <nav className="course-jump" aria-label="Jump to path">
      {groups.map(p=><a key={p.id} href={"#"+p.id}>{p.title} ↓</a>)}
      <a href="#practice">Final practice ↓</a>
    </nav>
    {groups.map(path=>{
      const entries = items.filter(t=>t.topic===path.id);
      const count = entries.filter(t=>done.includes(t.slug)).length;
      return <section key={path.id} className="course-block" id={path.id}>
        <div>
          <img src={"/art-v1/"+path.id+".webp"} width="800" height="320" loading="lazy" alt=""/>
          <h2>{path.title}</h2><p>{path.description}</p>
          <progress aria-label={path.title} value={count} max={entries.length}/> {count} / {entries.length}
        </div>
        <ol>{entries.map((t,i)=>
          <li key={t.slug}>
            <a href={url(t.slug)}>
              <span className={done.includes(t.slug)?"finished":""}>{done.includes(t.slug)?<span aria-label="Completed" role="img">✓</span>:i+1}</span>
              <div><h3>{t.title}</h3><p>{t.question}</p></div>
              <Icon name="arrow"/>
            </a>
          </li>)}
        </ol>
      </section>;
    })}
  </>;
}

export function Finish({items,slug}: {items:Syllabus;slug:string}) {
  const {done,toggle,error} = useProgress(items,storageKey);
  const i = items.findIndex(t=>t.slug===slug);
  const next = items[i+1];
  return <div className="course-end">
    <button className="im-btn" aria-pressed={done.includes(slug)} onClick={()=>toggle(slug)}>
      {done.includes(slug)?"✓ Completed · Undo":"Mark as complete"}
    </button>
    <small role="status">{error?"Couldn’t access progress in this browser.":done.length+" of "+items.length+" complete · Saved only in this browser"}</small>
    <a className="im-next" href={next?url(next.slug):"/learn/#practice"}>
      {next?"Next lesson · "+next.title:"Try the final practice case"} <Icon name="arrow"/>
    </a>
  </div>;
}

export function KnowledgeCheck({check}: {check:Check}) {
  const [answer,setAnswer] = useState<number>();
  return <section className="knowledge-check" aria-labelledby="check-title">
    <div className="im-label">Check your thinking</div>
    <h2 id="check-title">{check.question}</h2>
    {check.answers.map((text,i)=>
      <button key={text} aria-pressed={answer===i}
        className={answer===i ? i===check.correct?"correct":"incorrect" : ""}
        onClick={()=>setAnswer(i)}>
        <span>{String.fromCharCode(65+i)}</span>{text}
      </button>)}
    <div role="status">{answer!==undefined && <p>
      <strong>{answer===check.correct?"That’s right.":"Take another look."}</strong> {check.explanation}
    </p>}</div>
  </section>;
}
