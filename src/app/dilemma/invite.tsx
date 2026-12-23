"use client";
import {useEffect,useRef,useState} from "react";
import {scheduledSlug,indiaIndex,readRounds,dueForReview,storageKey} from "@/lib/round-clock";
import {Icon} from "../guide";
import {sourceFor} from "@/lib/campaign";

export function DailyInvite({titles}:{titles:Record<string,string>}){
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
    <p><strong>{title}</strong><br/>Choose twice, compare with others and see the question through an Indian thinker’s eyes.</p>
    <div className="im-actions">
      <a ref={invite} className="im-btn" href={"/dilemma/"+campaign}>{due?"Review & play":"Play today’s dilemma"} <Icon name="arrow"/></a>
      <a href={"/challenge/"+campaign} className="im-btn outline">Challenge a friend</a>
    </div>
  </>
}
