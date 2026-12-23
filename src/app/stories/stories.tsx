"use client";
import {useState,useEffect,useRef} from "react";
import {Account} from "../community/accounts";
import {message,send,dateLabel} from "../community/service";

export type Story={id:string;scene:string;question:string;due:string;approved:number;published:number;mine:number;
  result:string|null;reflection:string|null;answer:string|null;total:number;positive:number|null};
type Feed={alias:string|null;today:string;stories:Story[];suspended:boolean};

export function Stories(){
  const [feed,set]=useState<Feed>(),[error,warn]=useState(""),[busy,wait]=useState(false);
  const [account,modal]=useState(false),[form,show]=useState(false),[mine,filter]=useState(false);
  const seq=useRef(0);
  async function load(){
    const n=++seq.current;
    warn("");wait(true);
    try{
      const next=await send<Feed>({kind:"social.stories"});
      if(n===seq.current)set(next);
    }catch(e){if(n===seq.current)warn(message(e))}
    finally{if(n===seq.current)wait(false)}
  }
  useEffect(()=>{
    void load();
    function resume(e:PageTransitionEvent){if(e.persisted)void load()}
    window.addEventListener("pageshow",resume);
    return ()=>window.removeEventListener("pageshow",resume);
  },[]);
  async function act(action:string,id?:string,data?:object){
    if(busy)return;
    if(!feed?.alias){modal(true);return}
    wait(true);warn("");
    try{
      await send({kind:"social."+action,id,as:feed.alias,...data});
      if(action==="submit"){show(false);filter(true)}
      await load();
    }catch(e){warn(message(e));wait(false)}
  }
  const visible=feed?.stories.filter(s=>!mine||s.mine||s.answer)??[];
  const closed=visible.filter(s=>s.answer&&s.published);
  return <>
    {account&&<Account alias={feed?.alias??null} close={()=>modal(false)} refresh={()=>{filter(false);show(false);void load()}}/>}
    {busy&&<p role="status">Updating stories…</p>}
    {error&&<p role="alert">{error} <button className="pilot-link" onClick={()=>void load()}>Retry</button></p>}
    {feed&&<>
      <div className="spread">
        <button className="im-btn" disabled={busy||feed.suspended} onClick={()=>feed.alias?show(!form):modal(true)}>{form?"Cancel":feed.alias?"Share a decision":"Join or sign in"}</button>
        {feed.alias&&<button className="pilot-link" disabled={busy} onClick={()=>modal(true)}>@{feed.alias}</button>}
        <a href="/community/">Decision Room →</a>
      </div>
      {feed.suspended&&<p>Publishing is paused for this account.</p>}
      {form&&<form className="sheet" onSubmit={e=>{
        e.preventDefault();const data=new FormData(e.currentTarget);
        void act("submit",undefined,{scene:data.get("scene"),question:data.get("question"),days:Number(data.get("days")),consent:true});
      }}>
        <h2>Share your own decision</h2>
        <p>Remove names, contact details, places, employers and anything that could identify someone. Please skip sensitive or confidential situations.</p>
        <label>What did you decide? (30–600 characters)<textarea required name="scene" minLength={30} maxLength={600} rows={4} placeholder="I’ve decided to practise speaking for ten minutes each morning before work."/></label>
        <label>Ask a yes or no question (10–150 characters)<input name="question" required minLength={10} maxLength={150} placeholder="Will I complete at least 20 sessions?" /></label>
        <label>When will you return?<select name="days"><option value="30">In 30 days</option><option value="90">In 90 days</option></select></label>
        <label className="agree"><input type="checkbox" required/>This is my story. I agree to public sharing without my nickname after review and will return here to post an update.</label>
        <button disabled={busy} className="im-btn">Submit for review</button>
      </form>}
      <div className="spread">
        <h2>{mine?"My stories & predictions":"Recent decisions"}</h2>
        {feed.alias&&<button className="pilot-link" onClick={()=>filter(!mine)}>{mine?"Show all":"My stories & predictions"}</button>}
      </div>
      {mine&&closed.length>0&&<p>Matches with author updates · {closed.filter(s=>s.result===s.answer).length} of {closed.length}</p>}
      {!visible.length&&<div className="sheet">
        <h3>{mine?"Nothing saved here yet":"Be the first to share a decision"}</h3>
        <p>{mine?"Make a prediction to follow a story here.":"There are no approved stories yet. Share a decision you’ve already made, then come back in 30 or 90 days to tell us how it went."}</p>
        <a href="/challenge/">Try five dilemmas with a friend →</a>
      </div>}
      {visible.map(s=><article className="sheet" key={s.id}>
        <div className="im-label">{s.mine?"Your story · ":""}{!s.approved?"Awaiting review":s.published?"Outcome posted":s.result?"Update in review":s.due<=feed.today?"Awaiting update":"Check back "+dateLabel(s.due)}</div>
        <p>{s.scene}</p><h3>{s.question}</h3>
        {s.answer&&<p>Your prediction · <b>{s.answer}</b>{s.published&&(s.answer===s.result?" · Matched":" · Different outcome")}</p>}
        {!!s.published&&<div className="counter"><b>Author’s answer · {s.result}</b><p>{s.reflection}</p></div>}
        {!!s.approved&&<small>{s.total} predictions{s.positive!==null?" · "+Math.round(100*s.positive/s.total)+"% predicted yes":""}</small>}
        {!s.mine&&!s.answer&&s.due>feed.today&&!feed.suspended&&<>
          <p>Choose once to follow this story. Your prediction locks immediately. The group split appears after five predictions.</p>
          <div className="spread">{["yes","no"].map(answer=><button className="im-btn outline" key={answer} disabled={busy} onClick={()=>void act("predict",s.id,{answer})}>Predict {answer}</button>)}</div>
        </>}
        {!!s.mine&&!!s.approved&&s.due<=feed.today&&!s.result&&<form onSubmit={e=>{
          e.preventDefault();const data=new FormData(e.currentTarget);
          void act("resolve",s.id,{answer:data.get("answer"),reflection:data.get("reflection"),consent:true});
        }}>
          <label>Did it happen?<select name="answer" required defaultValue=""><option value="" disabled>Choose an answer</option><option value="yes">Yes</option><option value="no">No</option></select></label>
          <label>What did you learn? (10–400 characters)<textarea name="reflection" required minLength={10} maxLength={400}/></label>
          <label className="agree"><input type="checkbox" required/>I removed identifying details and agree to public sharing after review.</label>
          <button className="im-btn" disabled={busy}>Send update for review</button>
        </form>}
        {!!s.mine&&<div className="spread"><button className="pilot-link" disabled={busy} onClick={()=>{if(confirm("Permanently delete this story and all its predictions?"))void act("delete",s.id)}}>Delete story</button></div>}
      </article>)}
      <small>Stories are self-reported. Updates depend on authors returning. Dates use India time. We remove stories and predictions 90 days after the follow-up date. Authors can delete earlier. Flag concerns through feedback.</small>
    </>}
  </>
}
