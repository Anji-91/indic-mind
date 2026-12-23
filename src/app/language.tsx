"use client";
import "./activities.css";
import {useEffect,useState} from "react";
import {turns} from "@/lib/dilemma";

type Language="en"|"hi"|"hinglish";
type Pack=Record<string,string[]>;
const preference="indic:language";
export function useLanguage(){
  const [requested,choose]=useState<Language>("en");
  const [active,set]=useState<{code:Language;pack:Pack}>({code:"en",pack:{}});
  const [error,warn]=useState(false);
  useEffect(()=>{
    try{
      const code=new URLSearchParams(location.search).get("lang")??localStorage.getItem(preference);
      if(code==="hi"||code==="hinglish"||code==="en")choose(code);
    }catch{}
  },[]);
  useEffect(()=>{
    let live=true;
    warn(false);
    if(requested==="en")set({code:"en",pack:{}});
    else (requested==="hi"?import("@/data/hi.json"):import("@/data/hinglish.json"))
      .then(module=>{if(live)set({code:requested,pack:module.default})})
      .catch(()=>{if(live)warn(true)});
    return ()=>{live=false};
  },[requested]);
  const lang=active.code;
  const t=(en:string,hi:string,mix:string)=>lang==="en"?en:lang==="hi"?hi:mix;
  function translate<T extends {slug:string;title:string;scene?:string}>(item:T){
    const record=active.pack[item.slug];
    const turn=turns[item.slug];
    return {...item,title:record?.[0]??item.title,scene:record?.[1]??item.scene,
      choices:[...(record?record.slice(2,4):turn.choices),t("I need another option","मुझे दूसरा विकल्प चाहिए","Mujhe koi aur option chahiye")],
      twist:record?.[4]??turn.twist};
  }
  const picker=<div className="languages" role="group" aria-label="Dilemma language">
    {(["en","hi","hinglish"] as const).map((code,i)=><button key={code} type="button" aria-pressed={requested===code}
      onClick={()=>{
        choose(code);
        try{
          localStorage.setItem(preference,code);
          const url=new URL(location.href);
          url.searchParams.set("lang",code);
          history.replaceState(history.state,"",url);
        }catch{}
      }}>{["English","हिन्दी","Hinglish"][i]}</button>)}
    {error?<small role="alert">Translation unavailable. Choose English and retry.</small>:requested!==lang&&<small role="status">Loading…</small>}
  </div>;
  return {lang,t,translate,picker,htmlLang:t("en","hi","hi-Latn")};
}
export type LanguageTools=ReturnType<typeof useLanguage>;
