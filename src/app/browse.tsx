"use client";
import {useEffect,useState} from "react";
import type {Lesson,thinkers as allPeople} from "@/data/wisdom";
import {useProgress} from "./progress";
import {Icon} from "./guide";

function Filters({items,value,choose,label}:{items:string[];value:string;choose:(s:string)=>void;label:string}){
  return <div className="choices" role="group" aria-label={label}>
    {items.map(item=><button key={item} aria-pressed={value===item} onClick={()=>choose(item)}>{item}</button>)}
  </div>
}
function matches(text:string,query:string){
  const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  return normalize(query.trim()).split(/\s+/).every(term=>normalize(text).includes(term));
}
export function Directory({thinkers}:{thinkers:Pick<typeof allPeople[number],"name"|"slug"|"argument"|"idea"|"school">[]}){
  const [query,setQuery]=useState("");
  const [region,setRegion]=useState("All");
  const groups=["All","Indian traditions","Other traditions"];
  const list=thinkers.map((person,i)=>({person,i})).filter(({person:p,i})=>
    (region==="All"||region===groups[i<16?1:2]) && matches([p.name,p.school,p.idea,p.argument].join(" "),query));
  return <main className="im im-wrap browse">
    <div className="im-label">The philosopher directory</div>
    <h1>Whose ideas interest you?</h1>
    <p>Start with a question, explore an argument and see where another thinker differs.</p>
    <input type="search" placeholder="Try compassion, freedom or Vedanta" aria-label="Search thinkers and ideas" value={query} onChange={e=>setQuery(e.target.value)}/>
    <Filters label="Traditions" items={groups} value={region} choose={setRegion}/>
    <div className="result-count" role="status">{list.length} of {thinkers.length} thinkers</div>
    <div className="catalog">{list.map(({person:p,i})=><a key={p.slug} href={"/philosophers/"+p.slug+"/"}>
      <span>{p.school}</span><h2>{p.name}</h2><p>{p.idea}</p><Icon name="arrow"/>
    </a>)}</div>
    {!list.length && <button className="im-btn outline" onClick={()=>{setRegion("All");setQuery("")}}>Show all thinkers</button>}
  </main>
}

const goals:Record<string,string>={
  Work:"Choose what to pursue and how to work with others.",
  Relationships:"Practise honest conversations while protecting the relationships you value.",
  Fairness:"Test a rule by looking at who has a say and who pays the cost.",
  Identity:"Examine the stories you tell about yourself and what might change.",
  Attention:"Notice where your time goes and try a different habit."
};
export function Paths({lessons,thinkers}:{lessons:(Omit<Lesson,"prompt"|"views">&{views:number[]})[];thinkers:string[]}){
  const lesson=(i:number)=>"/wisdom/"+lessons[i].slug+"/";
  const [topic,setTopic]=useState("All");
  const [query,setQuery]=useState("");
  const [confirm,setConfirm]=useState(false);
  const {done,toggle,error}=useProgress(lessons);
  useEffect(()=>{
    const update=()=>{
      const hash=location.hash.slice(1);
      setTopic(Object.hasOwn(goals,hash)?hash:"All");
    };
    update();window.addEventListener("hashchange",update);
    return ()=>window.removeEventListener("hashchange",update);
  },[]);
  const filtered=lessons.map((item,i)=>({item,i})).filter(({item})=>topic==="All"||item.topic===topic);
  const list=filtered.filter(({item})=>matches([item.topic,item.title,item.scene,...item.views.map(i=>thinkers[i])].join(" "),query));
  const next=list.find(({item})=>!done.includes(item.slug));
  const completed=filtered.filter(({item})=>done.includes(item.slug)).length;
  return <main className="im im-wrap browse">
    <div className="im-label">Learning paths · 100 dilemmas</div>
    <h1>What’s on your mind?</h1>
    <p>Choose a theme. Compare two views, write your response and mark a reading complete to pick up here later.</p>
    <Filters label="Choose a path" items={["All",...Object.keys(goals)]} value={topic} choose={choice=>{
      setTopic(choice);setQuery("");history.replaceState(null,"",choice==="All"?location.pathname:"#"+choice);
    }}/>
    <div className="path-summary">
      <div><h2>{topic==="All"?"All readings":topic}</h2>
        <p>{goals[topic]??"Explore freely or follow a theme at your own pace."}</p>
        <progress aria-label="Completed readings" max={filtered.length} value={completed}/>
        <span role="status">{error?"Storage unavailable":completed+" of "+filtered.length+" completed in this browser"}</span>
      </div>
      {next&&!query&&<a className="im-btn" href={lesson(next.i)}>{completed?"Continue":"Start reading"} <Icon name="arrow"/></a>}
    </div>
    <input type="search" placeholder="Search by dilemma or thinker" aria-label="Search within path" value={query} onChange={e=>setQuery(e.target.value)}/>
    <div className="result-count" role="status">{list.length} {list.length===1?"reading":"readings"}</div>
    <div className="catalog">{list.map(({item,i})=><a key={item.slug} href={lesson(i)}>
      <span>{item.topic}{done.includes(item.slug)?" · ✓ Completed":""}</span>
      <h2>{item.title}</h2><p>{item.views.map(id=>thinkers[id]).join(" and ")}</p><Icon name="arrow"/>
    </a>)}</div>
    {!list.length && <a className="im-btn" href="/council/">Ask the Council instead →</a>}
    {!!done.length && <div className="track">{confirm?<><p>Clear completion marks across all paths? Notebook entries will stay.</p>
      <button onClick={()=>{toggle();setConfirm(false)}}>Clear marks</button> <button onClick={()=>setConfirm(false)}>Cancel</button></>:
      <button onClick={()=>setConfirm(true)}>Reset all reading progress</button>}</div>}
  </main>
}
