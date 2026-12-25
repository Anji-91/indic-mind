"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { saveReflection } from "@/lib/reflection";

const paths = {
  search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  book:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  arrow:"M3 12h17m-7-7 7 7-7 7",
  sun:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  menu:"M3 6h18M3 12h18M3 18h18",
  close:"M5 5l14 14M5 19 19 5"
};
export function Icon({name}:{name:keyof typeof paths}) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
export function Today(){
  return <a className="im-btn outline" href="/daily/"><Icon name="sun"/>Today’s wisdom</a>
}
const more = [
  ["For trainers · Private group challenges","/groups/"],
  ["Friend challenge · Predict five choices","/challenge/"],["My patterns · Saved rounds","/profile/"],["Community stories · What happened next?","/stories/"],
  ["Decision lab · Interactive stories","/lab/"],["Work through my own decision","/lab/#my-decision"],
  ["Community · Decision Room and weekly forecast","/community/"],["Learning paths · Decision science and human behavior","/learn/"],["Philosophy · 100 dilemmas","/paths/"],["Philosopher directory","/philosophers/"],["Daily wisdom","/daily/"],["Difficult conversations · Free workbook","/workbook/"],
  ["Ask the Council","/council/"],["Source library","/library/"],["Notebook","/reflect/"],
  ["Daily Dilemma","/dilemma/"],["Question ledger","/questions/"],["Thought graph","/explore/"],["Life explorer","/life/"],["Debate arena","/arena/"]
];
export function Header(){
  const pathname=usePathname();
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const resultsPane=useRef<HTMLDivElement>(null);
  const links=[["Daily dilemma","/dilemma/"],["Challenge","/challenge/"],["My patterns","/profile/"],["Community","/community/"],["Learn","/learn/"],["For trainers","/groups/"]];
  const menu = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    navigation.current?.querySelector("a")?.focus();
    const wide = window.matchMedia("(min-width: 931px)");
    const close = () => setOpen(false);
    function outside(event: Event) {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !navigation.current?.contains(target)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      close();
      menu.current?.focus();
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("focusin", outside);
    document.addEventListener("pointerdown", outside);
    wide.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("pointerdown", outside);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  const [index,setIndex]=useState<(query:string) => string[][]>();
  const [failed,setFailed]=useState(false);
  async function loadSearch(){
    if(index)return;
    setFailed(false);
    try{
      const [{thinkers,lessons,profile,lesson},{topics},{stories},{default:cases},{storyTerms,searchReadings}]=await Promise.all([import("@/data/wisdom"),import("@/data/curriculum"),import("@/data/lab"),import("@/data/technology-decisions.json"),import("@/lib/reading-search")]);
      const rows = [
        ...more,
        ...stories.map(s=>[s.title,"/lab/"+s.slug+"/",[s.name,s.teaser,s.scene,storyTerms[s.slug],...s.lessons].join(" ")]),
        ...cases.map(c=>[c.label+" · "+c.person,"/decisions/"+c.slug+"/",[c.question,...c.cues].join(" ")]),
        ...topics.map(t=>[t.title,"/learn/"+t.slug+"/",[t.question,t.intro,...t.concepts.flat()].join(" ")]),
        ...thinkers.map((p,i)=>[p.name,profile(i),p.school+" "+p.idea+" "+p.argument]),
        ...lessons.map((p,i)=>[p.title,lesson(i),p.topic+" "+p.slug+" "+p.scene+" "+p.prompt]),
      ];
      setIndex(() => (query:string) => searchReadings(rows,query));
    }catch{setFailed(true)}
  }
  const term=query.trim().toLowerCase();
  const results=term ? index?.(term) ?? more.filter(row => row[0].toLowerCase().includes(term)) : more;
  const mainNav = <nav ref={navigation} id="main-navigation" aria-label="Main" className={open?"expanded":""}>{links.map(([name,url])=><a key={url} href={url} onClick={()=>setOpen(false)} aria-current={pathname.replace(/\/$/,"")===url.replace(/\/$/,"")||(url!=="/"&&pathname.startsWith(url))?"page":undefined}>{name}</a>)}
      {!pathname.startsWith("/owner")&&<button className="menu-feedback" onClick={()=>{
        setOpen(false);
        document.getElementById("open-feedback")?.click();
      }}>Give feedback</button>}
    </nav>;
  return <header className="im-head"><div className="im-wrap">
    <a className="im-brand" href="/"><svg width="43" height="42" viewBox="0 0 48 44" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M24 36Q10 23 24 5Q38 23 24 36ZM24 36Q6 34 7 12Q15 14 18 20M24 36Q42 34 41 12Q33 14 30 20M8 23L1 21Q6 40 24 36Q42 40 47 21L40 23"/>
      <path d="M24 30Q18 23 24 14Q30 23 24 30" fill="currentColor"/>
    </svg>Indic Mind</a>
    {!open && mainNav}
    <button className="im-icon" aria-label="Search" onClick={()=>{setOpen(false);dialog.current?.showModal();void loadSearch()}}><Icon name="search"/></button>
    <a className="im-btn" href="/reflect/" aria-label="My notebook"><Icon name="book"/><span>My notebook</span></a>
    <button ref={menu} aria-controls="main-navigation" className="im-icon im-menu" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)}><Icon name={open?"close":"menu"}/></button>
    {open && mainNav}
    <dialog className="im-search" ref={dialog} aria-label="Search Indic Mind"
      onKeyDown={event => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          event.currentTarget.close();
        }
      }}
      onClose={() => {setQuery("");resultsPane.current?.scrollTo(0,0)}}>
      <div className="im-query">
        <input autoFocus type="search" aria-label="Search readings" placeholder="Search lessons, philosophers, questions…" value={query}
          onChange={e=>{setQuery(e.target.value);resultsPane.current?.scrollTo(0,0)}}/>
        <button className="im-icon" aria-label="Close search" onClick={()=>dialog.current?.close()}><Icon name="close"/></button>
      </div>
      <div className="im-results" ref={resultsPane}>
        {index && term && <span role="status" className="im-count">{results.length} {results.length===1?"result":"results"}</span>}
        {results.map(([name,url])=><a key={url} href={url} onClick={()=>dialog.current?.close()}>{name}<Icon name="arrow"/></a>)}
        {!index&&term&&(failed?<button className="pilot-link" onClick={loadSearch}>Retry loading readings</button>:<p role="status">Loading readings…</p>)}
        {index&&!results.length&&<p>No matching guides. <a href="/council/">Ask the Council about your topic →</a></p>}
      </div>
    </dialog>
  </div></header>
}

export function Prompt({question,prompt,citations,onDraft}:{question:string;prompt:string;citations:string[];onDraft?:(active:boolean)=>void}){
  const field=useId();
  const [draft,setDraft]=useState("");
  const [status,setStatus]=useState("");
  async function save(){
    setStatus("Saving…");
    try{
      await saveReflection(draft,{question,citations});
      setDraft("");onDraft?.(false);setStatus("Saved in this browser.");
    }catch{setStatus("Storage unavailable. Copy your response before leaving.")}
  }
  return <section className="im-response"><label htmlFor={field}>{prompt}</label>
    <textarea id={field} rows={4} value={draft} disabled={status==="Saving…"} onChange={e=>{setDraft(e.target.value);onDraft?.(!!e.target.value.trim());setStatus("")}} placeholder="Write your reflection…"/>
    <p>Saved only in this browser. Clearing site data removes your notes.</p>
    <button className="im-btn" disabled={!draft.trim()||status==="Saving…"} onClick={save}>Save to notebook</button> <span role="status">{status}</span> {status.startsWith("Saved") && <a href="/reflect/">Open notebook →</a>}
  </section>
}
