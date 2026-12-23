"use client";
import {useEffect,useState} from "react";
import {message,send} from "../community/service";
import {useLanguage,type LanguageTools} from "../language";
import {countCompletion} from "../pilot";
import type {Group,GroupRound} from "@/lib/groups";

type Item={slug:string;title:string;scene:string};
type Saved={id:string;expires:string;manager:string;slug:string};
const storage="indic:hosts";
const date=(s:string)=>new Date(s).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata"})+" IST";
function saved():Saved[]{
  const links:Saved[]=JSON.parse(localStorage.getItem(storage)??"[]");
  return links.filter(l=>l&&/^[\w-]{32}$/.test(l.id)&&Date.parse(l.expires)>Date.now());
}
function voteKey(id:string,create=false){
  const name="indic:group:"+id;
  try{
    const existing=localStorage.getItem(name);
    if(existing||!create)return existing;
    const key=crypto.randomUUID();
    localStorage.setItem(name,key);
    return key;
  }catch{if(create)throw Error("Allow browser storage to submit a group response. You can still play privately.")}
}

function Play({item,round,language,busy,act}:{item:Item;round:GroupRound;language:LanguageTools;busy:boolean;act:(action:string,data:object)=>void}){
  const [first,pick]=useState<number>(),[second,revise]=useState<number>();
  const {t,translate,htmlLang}=language;
  const {title,scene,choices,twist}=translate(item);
  const {stats,total,slug}=round;
  return <section className="sheet" lang={htmlLang}>
    <div className="im-label">{round.mine?"Response saved":t("Private round","निजी दौर","Private round")}</div>
    <h2>{title}</h2><p>{scene}</p>
    {first!==undefined&&<small>{t("First choice","पहली पसंद","Pehli choice")} · {choices[first]}</small>}
    {(first!==undefined||round.mine)&&<div className="counter"><b>{t("One more detail","एक और बात","Ek aur baat")}</b><p>{twist}</p></div>}
    {!round.mine&&second===undefined&&<>
      <strong>{first===undefined?t("What would you do?","आप क्या करेंगे?","Aap kya karenge?"):t("What would you do now?","अब आप क्या करेंगे?","Ab kya karenge?")}</strong>
      <div className="picks">{choices.map((label,i)=><button key={String(first)+i} onClick={()=>{
        if(first===undefined)pick(i);else{revise(i);countCompletion()}
      }}><span>{"ABC"[i]}</span>{label}</button>)}</div>
    </>}
    {second!==undefined&&<p><b>{t("Final choice","अंतिम पसंद","Final choice")} · {choices[second]}</b></p>}
    {!round.mine&&second!==undefined&&<>
      <p>{t("Send both choices to this group? Only group totals appear, after five responses.","दोनों जवाब समूह को भेजें? पाँच जवाबों के बाद सिर्फ़ कुल आँकड़े दिखेंगे।","Dono answers group ko bhejein? Paanch responses ke baad sirf group totals dikhenge.")}</p>
      <div className="spread"><button disabled={busy} className="im-btn" onClick={()=>act("submit",{slug,first,second})}>{t("Submit to group","समूह को भेजें","Group ko bhejein")}</button>
        <button className="pilot-link" disabled={busy} onClick={()=>{pick(undefined);revise(undefined)}}>Start over</button></div>
    </>}
    <div className="group-results" aria-live="polite">
      <b>{total} group {total===1?"response":"responses"}</b>
      {stats?<><p>{stats.changed} of {total} switched after the new fact.</p>
        {choices.map((label,i)=><div className="tally" key={label}><b>{label}</b>
          {[stats.before[i],stats.after[i]].map((v,j)=><div key={j}><span>{j?"Final":"First"}</span>
          <span className="track"><i style={{width:100*v/total+"%"}}/></span><strong>{v}</strong></div>)}
        </div>)}</>:<small>{total<5?"Breakdown starts at five responses.":"Submit to see the group breakdown."}</small>}
      {round.mine&&<button className="pilot-link" disabled={busy} onClick={()=>{
        if(confirm("Remove both choices from this round?"))act("withdraw",{slug})
      }}>Withdraw my response</button>}
    </div>
  </section>
}

export function Groups({items}:{items:Item[]}){
  const language=useLanguage();
  const {translate,picker}=language;
  const [id,select]=useState<string>(),[room,set]=useState<Group>(),[hosts,remember]=useState<Saved[]>([]);
  const [busy,wait]=useState(false),[error,warn]=useState(""),[copied,copy]=useState("");
  const [slug,change]=useState("credit"),[next,choose]=useState("salary"),[index,tab]=useState(0);
  const find=(slug:string)=>items.find(i=>i.slug===slug)!;
  const title=(slug:string)=>translate(find(slug)).title;
  async function load(token:string,action="read",data:object={}){
    wait(true);warn("");
    try{
      let manager;
      try{manager=saved().find(r=>r.id===token)?.manager}catch{}
      const group=await send<Group>({kind:"group."+action,id:token,manager,key:voteKey(token,action==="submit"),...data});
      if(action==="close"){
        localStorage.setItem(storage,JSON.stringify(saved().filter(r=>r.id!==token)));
        location.replace("/groups/");return;
      }
      set(group);
      if(action==="unlock")tab(1);
      if(action==="read"&&group.rounds[0].mine&&!group.rounds[1].mine&&Date.parse(group.unlock)<=Date.now())tab(1);
    }catch(e){warn(message(e));if(action==="read")set(undefined)}
    finally{wait(false)}
  }
  useEffect(()=>{
    const token=location.hash.slice(1);
    select(token);
    if(token)void load(token);
    else try{remember(saved())}catch{}
    function reload(){location.reload()}
    window.addEventListener("hashchange",reload);
    return ()=>window.removeEventListener("hashchange",reload);
  },[]);
  async function create(){
    wait(true);warn("");
    try{
      const manager=crypto.randomUUID();
      const links=saved();
      localStorage.setItem(storage,JSON.stringify(links));
      const result=await send<{id:string;expires:string}>({kind:"group.create",manager,slug,next});
      localStorage.setItem(storage,JSON.stringify([{...result,manager,slug},...links]));
      location.href="/groups/#"+result.id;
    }catch(e){warn(message(e))}
    finally{wait(false)}
  }
  const link=id?location.origin+"/groups/"+(language.lang==="en"?"":"?lang="+language.lang)+"#"+id:"";
  const locked=room&&Date.parse(room.unlock)>Date.now();
  return <>
    <div className="im-label">Private group challenge · Seven days</div>
    <h1>One group, <em>two rounds.</em></h1>
    {picker}
    {error&&<p role="alert">{error} {id&&<a href="/groups/">Create another challenge →</a>}</p>}
    {(busy||id===undefined)&&<small role="status">Opening challenge…</small>}
    {id===""&&<>
      <p>Choose a pair of dilemmas for friends, colleagues or a club. Send one link today and use it again in 48 hours.</p>
      <section className="sheet host-panel">
        <div className="im-label">Choose your questions</div>
        {[slug,next].map((value,i)=><label key={i}>{i?"Round 2 · Opens in 48 hours":"Round 1 · Opens now"}
          <select value={value} onChange={e=>(i?choose:change)(e.target.value)}>
            {items.map(item=><option key={item.slug} value={item.slug}>{translate(item).title}</option>)}
          </select><small>{translate(find(value)).scene}</small>
        </label>)}
        {slug===next&&<p role="alert">Choose two different dilemmas.</p>}
        <button className="im-btn" disabled={slug===next||busy} onClick={()=>void create()}>Create private link →</button>
        <p>Anyone with the link can play. Only the organiser and people who submitted see the breakdown after five responses. There’s no public listing or name collection.</p>
        <small>This browser keeps your organiser key. Keep it to open the next round early or delete the group. All responses expire with the link.</small>
      </section>
      {!!hosts.length&&<section><h2>Your open groups</h2>{hosts.map(r=><p key={r.id}><a href={"#"+r.id}>{title(r.slug)} →</a><br/><small>Expires {date(r.expires)}</small></p>)}</section>}
    </>}
    {room&&id&&<>
      <p>Responses stay in this group. Anyone with the link can join until {date(room.expires)}. Share it privately.</p>
      {room.host&&<section className="host-tools">
        <div className="im-label">Organiser controls · This browser</div>
        <div className="spread"><button className="im-btn" onClick={async()=>{try{await navigator.clipboard.writeText(link);copy("Group link copied.")}catch{copy(link)}}}>Copy group link</button>
        <a target="_blank" rel="noreferrer" href={"https://wa.me/?text="+encodeURIComponent("Play our private two-round challenge on Indic Mind. "+link)}>Invite on WhatsApp ↗</a></div>
        {copied&&<p role="status">{copied}</p>}
        <div className="spread">{locked&&<button disabled={busy} className="pilot-link" onClick={()=>{if(confirm("Open the second round now for everyone?"))void load(id,"unlock")}}>Open round 2 early</button>}
        <button disabled={busy} className="pilot-link" onClick={()=>{if(confirm("Close this link and delete every group response permanently?"))void load(id,"close")}}>Close and delete group</button></div>
      </section>}
      <div className="spread"><div className="languages">{room.rounds.map((r,i)=><button key={r.slug} aria-pressed={index===i} onClick={()=>tab(i)}>Round {i+1}{r.mine?" ✓":""}</button>)}</div>
        <button className="pilot-link" disabled={busy} onClick={()=>void load(id)}>Refresh results</button></div>
      {index===1&&locked?<div className="sheet"><h2>{title(room.rounds[1].slug)}</h2><p>Return to this link at {date(room.unlock)}. Refresh to open round two.</p></div>:
        <Play key={index+"-"+room.rounds[index].mine} item={find(room.rounds[index].slug)} language={language} round={room.rounds[index]} busy={busy} act={(action,data)=>void load(id,action,data)}/>}
      <a href="/groups/">Manage or create groups →</a>
    </>}
  </>
}
