"use client";
import {useState,useEffect,useRef} from "react";
import {useLanguage} from "../language";
import {countCompletion} from "../pilot";
import ResultCard from "../result-card";
import {turns,indiaIndex} from "@/lib/dilemma";
import {send,message} from "../community/service";

type Card={slug:string;title:string;scene:string;topic:string};
type Invite={id:string;expires:string;key:string};
type Opened={questions:string[];picks?:string};
const storage="indic:challenges";

const score=(own:string,theirs:string)=>Array.from(own).filter((a,i)=>a===theirs[i]).length;
function Share({text,link}:{text:string;link?:string}){
  const [copy,set]=useState("");
  const payload=text+(link?" "+link:"");
  return <>
    <div className="spread">
      <button className="im-btn" onClick={async()=>{
        try{await navigator.clipboard.writeText(link??text);set("Copied!")}catch{set(link??text)}
      }}>{link?"Copy link":"Copy score"}</button>
      <a href={"https://wa.me/?text="+encodeURIComponent(payload)} target="_blank" rel="noreferrer">Share on WhatsApp ↗</a>
    </div>
    {copy&&<p role="status">{copy}</p>}
  </>
}

function activeLinks():Invite[]{
  const saved=JSON.parse(localStorage.getItem(storage)??"[]");
  return saved.filter((r:Invite)=>r&&/^[\w-]{32}$/.test(r.id)&&Date.parse(r.expires)>Date.now());
}

export function Challenge({catalog}:{catalog:Card[]}){
  const {picker,translate,t,htmlLang,lang}=useLanguage();
  const options=(card:Card)=>translate(card).choices;
  const [id,setId]=useState(""),[cards,deal]=useState<Card[]>([]);
  const [own,pick]=useState(""),[guesses,guess]=useState(""),[theirs,reveal]=useState("");
  const [busy,wait]=useState(false),[error,warn]=useState(""),[created,save]=useState("");
  const [links,remember]=useState<Invite[]>([]);
  const anchor=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const token=location.hash.slice(1);
    function navigate(){location.reload()}
    window.addEventListener("hashchange",navigate);
    if(token){
      setId(token);
      send<Opened>({kind:"social.open",id:token}).then(({questions})=>{
        const selected=questions.map(s=>catalog.find(c=>c.slug===s)!);
        if(selected.some(c=>!c))throw Error("One of these questions is no longer available.");
        deal(selected);
      }).catch(e=>warn(message(e)));
    }else{
      const topics=Array.from(new Set(catalog.map(c=>c.topic)));
      deal(topics.map((topic,i)=>{
        const pool=catalog.filter(c=>c.topic===topic);
        return pool[Math.abs(indiaIndex()+i*7)%pool.length];
      }));
      try{remember(activeLinks())}catch{}
    }
    return ()=>window.removeEventListener("hashchange",navigate);
  },[catalog]);

  const predicting=!!id&&own.length>guesses.length;
  const index=predicting?guesses.length:own.length;
  const card=cards[index]?translate(cards[index]):null;
  function move(){
    requestAnimationFrame(()=>{
      anchor.current?.focus({preventScroll:true});
      anchor.current?.scrollIntoView({block:"nearest"});
    });
  }
  async function finish(){
    if(busy)return;
    wait(true);warn("");
    try{
      if(id){
        const value=await send<Opened>({kind:"social.reveal",id,guesses});
        reveal(value.picks!);
      }else{
        const key=crypto.randomUUID();
        const saved=activeLinks();
        localStorage.setItem(storage,JSON.stringify(saved));
        const value=await send<{id:string;expires:string}>({kind:"social.create",key,questions:cards.map(c=>c.slug),picks:own});
        const next=[{...value,key},...saved];
        remember(next);save(value.id);
        localStorage.setItem(storage,JSON.stringify(next));
      }
      move();
    }catch(e){warn(message(e))}
    finally{wait(false)}
  }
  async function revoke(link:Invite){
    if(!confirm("Disable this link for everyone?"))return;
    wait(true);warn("");
    try{
      await send({kind:"social.revoke",id:link.id,key:link.key});
      const next=activeLinks().filter(r=>r.id!==link.id);
      remember(next);if(created===link.id)save("");
      localStorage.setItem(storage,JSON.stringify(next));
    }catch(e){warn(message(e))}
    finally{wait(false)}
  }

  return <>
    <p>{id?"Your friend has chosen. Make your own call, then guess theirs. Your choices stay on this device.":"Choose once in each situation. Send a link and see if a friend can predict all five. New questions each day, no sign-in."}</p>
    {picker}
    <div tabIndex={-1} ref={anchor} className="game">
    {!cards.length&&!error&&<p role="status">Opening the challenge…</p>}
    {card&&<section className="sheet" lang={htmlLang}>
      <div className="spread"><div className="im-label">{card.topic}</div><b>{index+1} / 5</b></div>
      <div className="segments" aria-hidden="true">{cards.map((c,i)=><i key={c.slug} className={index>=i?"active":""}/>)}</div>
      <h2>{card.title}</h2><p>{card.scene}</p>
      <strong aria-live="polite">{predicting?t("What did your friend choose?","दोस्त ने क्या चुना?","Dost ne kya chuna?"):t("What would you do?","आप क्या करेंगे?","Aap kya karenge?")}</strong>
      <div className="picks">{options(card).map((label,i)=><button key={index+"-"+predicting+"-"+i} onClick={()=>{
        if(predicting)guess(guesses+i);else pick(own+i);
        if(index===cards.length-1&&(!id||predicting))countCompletion();
        move();
      }}><span>{"ABC"[i]}</span>{label}</button>)}</div>
    </section>}
    {cards.length>0&&!card&&!theirs&&!created&&<section className="sheet">
      <h2>{id?"Ready to compare?":"Your five choices"}</h2>
      {cards.map((c,i)=><div key={c.slug} className="recap"><b>{translate(c).title}</b><br/>You · {options(c)[Number(own[i])]}{id&&<><br/>Your guess · {options(c)[Number(guesses[i])]}</>}</div>)}
      <p>{id?"Send your guesses to reveal their choices. We don’t save guesses or send results to your friend.":"Creating a link stores these five answers for seven days. Anyone with the link can reveal them. You can disable the link from this browser."}</p>
      <button disabled={busy} className="im-btn" onClick={()=>void finish()}>{busy?"One moment…":id?"Reveal answers":"Create a share link"}</button>
    </section>}
    {own.length>0&&!created&&!theirs&&<button disabled={busy} className="pilot-link" onClick={()=>{
      if(id&&!predicting)guess(guesses.slice(0,-1));else pick(own.slice(0,-1));
      warn("");move();
    }}>← Back one choice</button>}
    {theirs&&<>
      <section className="score">
        <div className="im-label">Your results</div>
        <h2>You predicted {score(guesses,theirs)} of 5.</h2>
        <p>You agreed on {score(own,theirs)} decisions. {own===theirs?"Did you choose the same things for different reasons?":"Ask what tipped the balance on a decision where you differed."}</p>
        <Share text={"I predicted "+score(guesses,theirs)+"/5 of your choices on Indic Mind. We agreed on "+score(own,theirs)+"/5. Which choice surprised you?"}/>
      </section>
      <ResultCard predicted={score(guesses,theirs)} agreed={score(own,theirs)}/>
      {cards.map((c,i)=><section className="sheet" key={c.slug}>
        <div className="im-label">{own[i]===theirs[i]?"You agreed":"You differed"} · {guesses[i]===theirs[i]?"Correct guess":"Missed guess"}</div>
        <h3>{translate(c).title}</h3><p>You · {options(c)[+own[i]]}<br/>Your friend · {options(c)[+theirs[i]]}<br/>Your guess · {options(c)[+guesses[i]]}</p>
        <a href={"/dilemma/#"+c.slug}>Try it with a twist →</a>
      </section>)}
    </>}
    {error&&<p role="alert">{error} <a href={id?"/challenge/":"/dilemma/"}>{id?"Start a new challenge":"Play the daily dilemma"} →</a></p>}
    {links.map(link=><section key={link.id} className="sheet">
      <div className="im-label">{created===link.id?"Link ready":"Your active link"} · Expires {new Date(link.expires).toLocaleDateString("en-IN")}</div>
      <p>Ask your friend to share their score back with you.</p>
      <Share text={t("How well do you know me? Guess my five decisions on Indic Mind.","मेरे पाँच फ़ैसलों का अंदाज़ा लगाएँ।","Mere paanch faisle guess karo!")} link={location.origin+"/challenge/"+(lang==="en"?"":"?lang="+lang)+"#"+link.id}/>
      <button className="pilot-link" disabled={busy} onClick={()=>void revoke(link)}>Disable link</button>
    </section>)}
    {!id&&!own&&<p><a href="/groups/">Hosting a group? Create a private challenge →</a></p>}
    {(theirs||created)&&<a href={theirs?"/challenge/":"/dilemma/"}>{theirs?"Make your own challenge":"Play the daily dilemma"} →</a>}
    </div>
  </>
}
