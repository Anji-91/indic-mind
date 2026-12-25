"use client";

import {useEffect,useRef,useState} from "react";
import type {Lesson} from "@/data/wisdom";
import {storageKey,dailySlug,indiaIndex,turns,dueForReview,parseSaved,viewToRecall,type SavedRound} from "@/lib/dilemma";
import {Follow} from "../follow";
import {countCompletion} from "../pilot";
import {useLanguage,type LanguageTools} from "../language";
import {lazy,Suspense} from "react";
import {autoKey} from "@/lib/round-clock";
const Compare=lazy(()=>import("./compare").then(m=>({default:m.Compare})));
const Counterpoint=lazy(()=>import("./compare").then(m=>({default:m.Counterpoint})));
import {practicePack} from "@/lib/packs";
const Rehearsal=lazy(()=>import("./rehearsal"));
const ResultCard=lazy(()=>import("../result-card"));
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

function Share({slug,lang}:{slug:string;lang:string}){
  const [copied,setCopied]=useState("");
  async function copy(){
    const link=location.origin+"/dilemma/?src=friend&lang="+lang+"#"+slug;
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

function Round({slug,day,saved,save,lessons,language}:{language:LanguageTools;lessons:Brief[];slug:string;day:number;saved?:SavedRound;save:(round:SavedRound)=>void}){
  const {t,translate,lang,htmlLang}=language;
  const original=lessons.find(p=>p.slug===slug)!;
  const item=translate(original);
  const [first,choose]=useState<number|null>(null);
  const [second,reconsider]=useState<number|null>(null);
  const pack=practicePack(slug);
  const [preview,show]=useState(false);
  const [auto,setAuto]=useState(false);
  const [autoError,warn]=useState(false);
  useEffect(()=>{
    function sync(){try{setAuto(localStorage.getItem(autoKey)==="yes")}catch{}}
    sync();window.addEventListener("storage",sync);window.addEventListener("pageshow",sync);
    return ()=>{window.removeEventListener("storage",sync);window.removeEventListener("pageshow",sync)};
  },[]);
  const {data,status}=useCatalog(first!==null);
  const anchor=useRef<HTMLHeadingElement>(null);
  const steps=[t("First instinct","पहली प्रतिक्रिया","Pehli soch"),t("New information","नई जानकारी","Nayi baat"),t("Compare choices","तुलना","Compare karein")];
  const step=first===null?0:second===null?1:2;
  const labels=item.choices;
  function move(action:()=>void){
    action();
    requestAnimationFrame(()=>{
      anchor.current?.focus({preventScroll:true});
      anchor.current?.scrollIntoView({block:"nearest"});
    });
  }
  return <section className="play" lang={htmlLang}>
    <div className="round-top"><span className="im-label">{item.topic}</span>
      <span>{step+1} / 3 · {steps[step]}</span></div>
    <div className="round-steps" aria-hidden="true">{steps.map((label,i)=><span key={label} className={step>=i?"filled":""}/>)}</div>
    <h2 ref={anchor} tabIndex={-1}>{item.title}</h2>
    <p>{item.scene}</p>
    {first!==null&&<>
      <div className="choice-log">{t("First choice","पहली पसंद","Pehli choice")} <b>{labels[first]}</b></div>
      <div className="twist"><strong>{t("One more detail","एक और बात","Ek aur baat")}</strong><p>{item.twist}</p></div>
    </>}
    {second===null?<div className="round-options">
      <h3>{first===null?t("What would you do?","आप क्या करेंगे?","Aap kya karenge?"):t("What would you do now?","अब आप क्या करेंगे?","Ab kya karenge?")}</h3>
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
      <div className="choice-log">{t("Second choice","दूसरी पसंद","Doosri choice")} <b>{labels[second]}</b></div>
      <h3>{first===second?t("You held your position.","आपका फ़ैसला कायम रहा।","Aapka faisla wahi raha."):t("You reconsidered.","आपने फ़ैसला बदला।","Aapne faisla badla.")}</h3>
      {!pack&&<p>{lang!=="en"?t("","किस तथ्य से आपका फ़ैसला बदल सकता है?","Kaunsi baat aapka faisla badal sakti hai?"):second===2?"What third option could respect both concerns?":first===second?"Which fact would have been enough to change your mind?":"Which assumption did the new detail overturn?"}</p>}
    </>}
    {pack&&(preview||second!==null?<Suspense fallback={<small role="status">…</small>}>
      <Rehearsal pack={pack} slug={slug} second={second} language={language}/>
    </Suspense>:<button className="pilot-link example" onClick={()=>show(true)}>{t("Show a sample reply","जवाब का उदाहरण देखें","Sample reply dekhein")} ↓</button>)}
    {second!==null&&<>
      <Suspense fallback={<small role="status">Opening results…</small>}>
      <ResultCard title={item.title} lang={lang} slug={slug} changed={first!==second}/>
      {data&&(lang==="en"?<Counterpoint data={data} slug={slug} second={second}/>:<details lang="en"><summary>Counterpoint and Indian perspective · English</summary><Counterpoint data={data} slug={slug} second={second}/></details>)}
      {first!==null&&<Compare slug={slug} first={first} second={second} labels={labels}/>}
      </Suspense>
      <h3>{t("Keep this round","इस फ़ैसले को सहेजें","Yeh round save karein")}</h3>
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
          <button className="im-btn" onClick={()=>save({slug,day,first,second,review:0})}>{saved?t("Replace saved round","पुराना बदलें","Purana badlein"):t("Save for review","सहेजें","Save karein")}</button>}
        <a href="/profile/">My patterns →</a>
      </div>
      <small role="status">{saved&&saved.first===first&&saved.second===second?
        "Saved on this browser. "+(saved.review===2?"Both reviews complete.":saved.review===1?"Return for the second review on day seven or later.":"Come back tomorrow for a memory check."):
        "Saving keeps both choices in this browser and schedules two memory checks, after one and seven days."}</small>
      <div className="round-actions"><Share slug={slug} lang={lang}/><a href="/challenge/">Challenge a friend →</a></div>
      {slug===dailySlug(day)&&<p><a href="/community/" onClick={()=>{
        try{sessionStorage.setItem("indic:discuss",JSON.stringify({slug,day,first,second}))}catch{}
      }}>Take my choices to the discussion →</a> Publish only if you want to.</p>}
      {data?<Perspectives data={data} slug={slug}/>:status}
      <p><a href="/workbook/">Practise a difficult conversation for free →</a></p>
    </>}
    <div className="round-bottom">
      {first!==null&&<button className="pilot-link" onClick={()=>move(()=>{choose(null);reconsider(null);show(false)})}>{t("Start over","फिर से खेलें","Phir se khelein")}</button>}
      {second!==null&&<a href={"#"+lessons[(lessons.indexOf(original)+1)%lessons.length].slug}>{t("Another dilemma","अगली दुविधा","Agla sawaal")} →</a>}
    </div>
  </section>
}

export function DailyDilemma({lessons}:{lessons:Brief[]}){
  const language=useLanguage();
  const {t,translate}=language;
  const find=(slug:string)=>translate(lessons.find(item=>item.slug===slug)!);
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
    <Heading language={language} practice={active!==today}/>
    {review&&<details className="review-toggle"><summary>Review a saved round</summary><Recall key={review.slug+review.review} round={review} finish={()=>{
      write(saved.map(r=>r.slug===review.slug?{...r,review:r.review+1,lastReview:day}:r));
    }}/></details>}
    {pending.length>0&&<button className="pilot-link" onClick={()=>setReview(pending[0])}>Review another saved round ({pending.length})</button>}
    {error&&<p role="alert">{error}</p>}
    <div ref={start} className="round-picker">
      {language.picker}
      <label>{t("All","सभी","Sab")} {lessons.length} ▾<select aria-label={t("Choose a dilemma","दुविधा चुनें","Sawaal chunein")} value={active} onChange={e=>{location.hash=e.target.value}}>
        {[true,false].map(featured=><optgroup key={String(featured)} label={featured?t("Practise a reply","जवाब का अभ्यास","Reply practice"):t("More decisions","अन्य फ़ैसले","Aur decisions")}>
          {lessons.filter(p=>Boolean(practicePack(p.slug))===featured).map(p=>
            <option key={p.slug} value={p.slug}>{p.slug===today?t("Today · ","आज · ","Aaj · "):""}{translate(p).title}</option>)}
        </optgroup>)}
      </select></label>
    </div>
    <Round language={language} lessons={lessons} key={active} slug={active} day={day} saved={saved.find(r=>r.slug===active)} save={r=>write([...saved.filter(x=>x.slug!==active),r])}/>
    {active!==today&&<a className="back-today" href={"#"+today}>{t("Today’s round","आज की दुविधा","Aaj ka sawaal")} →</a>}
    <aside className="tomorrow"><div className="im-label">{t("Tomorrow’s dilemma","कल की दुविधा","Kal ka sawaal")}</div><h2>{find(dailySlug(day+1)).title}</h2>
      {saved.length>0&&<a href="/profile/">See your seven-day summary →</a>}
      <Follow/>
      <a href="/daily/">Read today’s Dhammapada verse →</a>
    </aside>
    {saved.length>0&&<details className="round-history">
      <summary>My saved rounds ({saved.length})</summary>
      {[...saved].reverse().map(r=><div key={r.slug}>
        <a href={"#"+r.slug}>{find(r.slug).title}</a>
        <p>{find(r.slug).choices[r.first]} → {find(r.slug).choices[r.second]}</p>
        <small>{r.review===2?"Reviews complete":dueForReview(r,day)?"Ready to review":"Review scheduled"} · {r.review}/2</small>
      </div>)}
      {confirm?<div className="round-actions"><button className="im-btn" onClick={()=>{write([]);setReview(undefined);setConfirm(false)}}>Clear all saved choices</button><button className="pilot-link" onClick={()=>setConfirm(false)}>Cancel</button></div>:
      <button className="pilot-link" onClick={()=>setConfirm(true)}>Clear saved rounds</button>}
    </details>}
  </div>
}

function Heading({language,practice}:{language?:LanguageTools;practice?:boolean}){
  const t=language?.t??((en:string)=>en);
  return (
    <header className="round-head" lang={language?.htmlLang}>
      <div className="im-label">{practice?t("Free · Two minutes","मुफ़्त · दो मिनट","Free · Do minute"):t("Free · Two minutes · Changes at midnight IST","मुफ़्त · दो मिनट · रोज़ रात १२ बजे नई दुविधा","Free · Do minute · Har raat 12 baje naya sawaal")}</div>
      <h1>{practice?t("Decision practice","फ़ैसले का अभ्यास","Decision practice"):t("The Daily Dilemma","आज की दुविधा","Aaj ka sawaal")}</h1>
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
      <label>All {lessons.length} ▾<select id="opening-list" disabled>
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
