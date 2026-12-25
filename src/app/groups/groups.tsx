"use client";
import {lazy,Suspense,useEffect,useState} from "react";
import {message,send} from "../community/service";
import {useLanguage,type LanguageTools} from "../language";
import {countCompletion} from "../pilot";
import type {Group,GroupRound} from "@/lib/groups";

import {packs,practicePack,type Pack} from "@/lib/packs";
const SessionGuide=lazy(()=>import("./session-guide"));
const Rehearsal=lazy(()=>import("../dilemma/rehearsal"));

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
  useEffect(()=>{
    if(!round.mine){pick(undefined);revise(undefined)}
  },[round.mine]);
  const {title,scene,choices,twist}=translate(item);
  const {stats,total,slug}=round;
  const pack=practicePack(slug);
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
    {pack&&(round.mine||second!==undefined)&&<details className="group-practice">
      <summary>{t("Practise a reply","जवाब का अभ्यास करें","Reply practice karein")}</summary>
      <Suspense fallback={<small>…</small>}><Rehearsal pack={pack} slug={slug} language={language} second={second} group/></Suspense>
    </details>}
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
  const {translate,picker,t,lang}=language;
  const [id,select]=useState<string>(),[room,set]=useState<Group>(),[hosts,remember]=useState<Saved[]>([]);
  const [busy,wait]=useState(false),[error,warn]=useState(""),[copied,copy]=useState("");
  const [custom,configure]=useState(false),[guide,expand]=useState(false);
  const [slug,change]=useState<string>(packs[0].cases[0]),[next,choose]=useState<string>(packs[0].cases[1]),[index,tab]=useState(0);
  const pack=packs.find(p=>p.cases[0]===slug&&p.cases[1]===next);
  const roomPack=packs.find(p=>p.cases.every((s,i)=>s===room?.rounds[i].slug));
  function preset(selected:Pack,update=true){
    configure(false);change(selected.cases[0]);choose(selected.cases[1]);
    if(update){
      const url=new URL(location.href);
      url.searchParams.set("pack",selected.id);
      history.replaceState(history.state,"",url);
    }
  }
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
      if(action==="unlock"){tab(1);copy("")}
      if(action==="read"&&group.rounds[0].mine&&!group.rounds[1].mine&&Date.parse(group.unlock)<=Date.now())tab(1);
    }catch(e){warn(message(e));if(action==="read")set(undefined)}
    finally{wait(false)}
  }
  useEffect(()=>{
    const token=location.hash.slice(1);
    select(token);
    if(token)void load(token);
    else{
      const params=new URLSearchParams(location.search);
      const selected=packs.find(p=>p.id===params.get("pack"));
      if(selected){preset(selected,false);expand(params.has("guide"))}
      try{remember(saved())}catch{}
    }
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
      location.href="/groups/"+(lang==="en"?"":"?lang="+lang)+"#"+result.id;
    }catch(e){warn(message(e))}
    finally{wait(false)}
  }
  const link=id?location.origin+"/groups/"+(language.lang==="en"?"":"?lang="+language.lang)+"#"+id:"";
  const locked=room&&Date.parse(room.unlock)>Date.now();
  const invite=t("Join our private challenge. Choose twice. Sharing your choices is optional.","हमारी निजी चुनौती में दो बार चुनें। जवाब भेजना वैकल्पिक है।","Private challenge mein do baar choose karein. Submit karna optional hai.")+" "+link;
  const reminder=room?[t("Round two","दूसरा दौर","Round two"),date(room.unlock),t("Use the same link before","इसी लिंक की अंतिम समय सीमा","Isi link ki deadline"),date(room.expires),link].join(" · "):"";
  async function clipboard(text:string,done:string){
    try{await navigator.clipboard.writeText(text);copy(done)}catch{copy(text)}
  }
  return <>
    <div className="im-label">Private group challenge · Seven days</div>
    <h1 lang={language.htmlLang}>{id?t("Two private rounds","दो निजी दौर","Do private rounds"):t("Run a 10-minute session","दस मिनट का सत्र चलाएँ","10 minute ka session chalayein")}</h1>
    {picker}
    {error&&<p role="alert">{error} {id&&<a href="/groups/">Create another challenge →</a>}</p>}
    {(busy||id===undefined)&&<small role="status">Opening challenge…</small>}
    {id===""&&<>
      <p className="intro" lang={language.htmlLang}>{t("Choose a session for your team or class. Share one link today and again in 48 hours.","अपनी टीम या कक्षा के लिए सत्र चुनें। एक ही लिंक आज और 48 घंटे बाद भेजें।","Team ya class ke liye session chunein. Wahi link aaj aur 48 hours baad bhejein.")}</p>
      <div className="templates" lang={language.htmlLang} role="group" aria-label="Session">
        {packs.map((p,i)=><button key={p.id} aria-pressed={!custom&&pack===p} onClick={()=>preset(p)}>
          <span>0{i+1}</span>{t(p.name[0],p.name[1],p.name[2])}
        </button>)}
        <button aria-pressed={custom} onClick={()=>{
          configure(true);expand(false);
          const url=new URL(location.href);
          url.searchParams.delete("pack");url.searchParams.delete("guide");
          history.replaceState(history.state,"",url);
        }}><span>+</span>{t("Custom pair","खुद चुनें","Khud chunein")}</button>
      </div>
      <section className="sheet host-panel">
        {pack&&!custom?<div className="preview" lang={language.htmlLang}>
          {pack.cases.map((s,i)=><div key={s}>
            <div className="im-label">{i?t("02 · In 48 hours","02 · 48 घंटे बाद","02 · 48 hours baad"):t("01 · Now","01 · अभी","01 · Abhi")}</div>
            <h3>{title(s)}</h3><p>{translate(find(s)).scene}</p>
          </div>)}
        </div>:[slug,next].map((value,i)=><label key={i}>{i?"Round 2 · Opens in 48 hours":"Round 1 · Opens now"}
          <select value={value} onChange={e=>(i?choose:change)(e.target.value)}>
            {items.map(item=><option key={item.slug} value={item.slug}>{translate(item).title}</option>)}
          </select><small>{translate(find(value)).scene}</small>
        </label>)}
        {slug===next&&<p role="alert">Choose two different dilemmas.</p>}
        {pack&&!custom&&<details className="guide-toggle" open={guide} onToggle={e=>expand(e.currentTarget.open)}>
          <summary>{t("Trainer guide & printout","प्रशिक्षक गाइड और प्रिंट","Trainer guide aur printout")}</summary>
          {guide&&<Suspense fallback={<small>…</small>}>
            <SessionGuide pack={pack} language={language} cases={pack.cases.map(s=>translate(find(s)))}/>
          </Suspense>}
        </details>}
        <button className="im-btn" disabled={slug===next||busy} onClick={()=>void create()}>{t("Create private link","निजी लिंक बनाएँ","Private link banayein")} →</button>
        <p lang={language.htmlLang}>{t("Anyone with the link can play. Only the organiser and people who submitted see the breakdown after five responses. No names are collected.","लिंक से कोई भी खेल सकता है। पाँच जवाबों के बाद सिर्फ़ आयोजक और जवाब भेजने वाले कुल आँकड़े देख सकते हैं। नाम नहीं लिए जाते।","Link se koi bhi khel sakta hai. Paanch responses ke baad sirf organiser aur submit karne wale totals dekh sakte hain. Naam nahi liye jaate.")}</p>
        <small lang={language.htmlLang}>{t("This browser holds your organiser key. Use it to open round two early or delete the group. Responses expire with the link.","आयोजक की कुंजी इसी ब्राउज़र में रहेगी। यहीं से दूसरा दौर पहले खोलें या समूह हटाएँ। लिंक के साथ जवाब भी समाप्त होंगे।","Organiser key isi browser mein rahegi. Yahin se round two jaldi kholein ya group delete karein. Responses link ke saath expire honge.")}</small>
      </section>
      {!!hosts.length&&<section><h2>Your open groups</h2>{hosts.map(r=><p key={r.id}><a href={"#"+r.id}>{title(r.slug)} →</a><br/><small>Expires {date(r.expires)}</small></p>)}</section>}
    </>}
    {room&&id&&<>
      <small className="expiry">{t("Anyone with the link can join until","लिंक से जुड़ने की अंतिम समय सीमा","Link se join karne ki deadline")} {date(room.expires)}.</small>
      {room.host&&<section className="host-tools">
        <div className="im-label">Organiser controls · This browser</div>
        <div className="spread"><button className="im-btn" onClick={()=>void clipboard(link,"Group link copied.")}>Copy group link</button>
        <a target="_blank" rel="noreferrer" href={"https://wa.me/?text="+encodeURIComponent(invite)}>Invite on WhatsApp ↗</a></div>
        <div className="spread">
          <button className="pilot-link" onClick={()=>void clipboard(invite,"Invite copied.")}>Copy invite</button>
          <button className="pilot-link" onClick={()=>void clipboard(reminder,"Reminder copied.")}>Copy round 2 reminder</button>
        </div>
        <small>Round 2 · {date(room.unlock)}</small>
        {copied&&<p role="status">{copied}</p>}
        {roomPack&&<div className="spread">
          <a href={"/groups/?pack="+roomPack.id+"&lang="+lang+"&guide=1"} target="_blank" rel="noreferrer">Trainer guide ↗</a>
          <a href={"/groups/?pack="+roomPack.id+"&lang="+lang}>Reuse for another group →</a>
        </div>}
        <div className="spread">{locked&&<button disabled={busy} className="pilot-link" onClick={()=>{if(confirm("Open the second round now for everyone?"))void load(id,"unlock")}}>Open round 2 early</button>}
        <button disabled={busy} className="pilot-link" onClick={()=>{if(confirm("Close this link and delete every group response permanently?"))void load(id,"close")}}>Close and delete group</button></div>
      </section>}
      <div className="spread"><div className="languages">{room.rounds.map((r,i)=><button key={r.slug} aria-pressed={index===i} onClick={()=>tab(i)}>Round {i+1}{r.mine?" ✓":""}</button>)}</div>
        <button className="pilot-link" disabled={busy} onClick={()=>void load(id)}>Refresh results</button></div>
      {index===1&&locked?<div className="sheet"><h2>{title(room.rounds[1].slug)}</h2><p>Return to this link at {date(room.unlock)}. Refresh to open round two.</p></div>:
        <Play key={index} item={find(room.rounds[index].slug)} language={language} round={room.rounds[index]} busy={busy} act={(action,data)=>void load(id,action,data)}/>}
      <a href="/groups/">Manage or create groups →</a>
    </>}
  </>
}
