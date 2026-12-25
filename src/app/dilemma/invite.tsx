"use client";
import {useEffect,useRef,useState} from "react";
import {scheduledSlug,indiaIndex,readRounds,dueForReview,storageKey} from "@/lib/round-clock";
import {Icon} from "../guide";
import {sourceFor} from "@/lib/campaign";

export function DailyInvite({titles,children}:{children:React.ReactNode;titles:Record<string,string>}){
  const [title,setTitle]=useState("Would one new fact change your mind?");
  const [due,setDue]=useState(false);
  const invite=useRef<HTMLAnchorElement>(null);
  const [campaign,setCampaign]=useState("");
  useEffect(()=>{
    const code=sourceFor(location.pathname,location.search,"");
    if(code!=="direct")setCampaign("?src="+code);
  },[]);
  useEffect(()=>{
    // Warm one small public document after the home page has loaded.
    // Skip metered or slow connections when the browser exposes that signal.
    const link=invite.current;
    const hint=document.createElement("link");
    if(!link||!hint.relList.supports("prefetch")||!("IntersectionObserver" in window))return;
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
    if(connection?.saveData||["slow-2g","2g","3g"].includes(connection?.effectiveType??""))return;
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting)||document.visibilityState!=="visible")return;
      observer.disconnect();
      hint.rel="prefetch";
      hint.as="document";
      hint.href=link.href;
      document.head.appendChild(hint);
    });
    const observe=()=>observer.observe(link);
    if(document.readyState==="complete")observe();
    else window.addEventListener("load",observe,{once:true});
    return ()=>{
      window.removeEventListener("load",observe);
      observer.disconnect();
      hint.remove();
    };
  },[]);
  useEffect(()=>{
    function refresh(){
      const day=indiaIndex();
      setTitle(titles[scheduledSlug(day,Object.keys(titles))]);
      try{setDue(readRounds(localStorage.getItem(storageKey),titles).some(r=>dueForReview(r,day)))}catch{setDue(false)}
    }
    refresh();
    window.addEventListener("pageshow",refresh);
    const timer=setInterval(refresh,60000);
    return ()=>{window.removeEventListener("pageshow",refresh);clearInterval(timer)};
  },[titles]);
  return <>
    <section className="im-hero school">{children}<div className="im-wrap">
      <div className="im-label"><span/>Decision practice · Free · 2 min</div>
      <h1>Can you promise<br/><em>Friday?</em></h1>
      <p>Your team wants a delivery date. The hardest test hasn’t run yet. Make the call, get one new fact and practise what you’d say to the client.</p>
      <div className="im-actions">
        <a ref={invite} className="im-btn" href={"/dilemma/"+campaign+"#deadline"}>Try this decision <Icon name="arrow"/></a>
        <a className="im-btn outline" href={"/groups/"+campaign}>Run a group session</a>
      </div>
      <div className="try-language">Also in {["हिन्दी","Hinglish"].map((label,i)=><a key={label} lang={i?"hi-Latn":"hi"} href={"/dilemma/"+(campaign?campaign+"&":"?")+"lang="+(i?"hinglish":"hi")+"#deadline"}>{label}</a>)}</div>
    </div></section>
    <a className="im-wrap daily-strip" href={"/dilemma/"+campaign}>
      <div className="im-label"><Icon name="sun"/>Today’s dilemma</div>
      <h2>{title}</h2>
      <span>{due?"Review & play":"Play today’s dilemma"} <Icon name="arrow"/></span>
    </a>
  </>
}
