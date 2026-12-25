"use client";
import {useState} from "react";
import {rehearsals} from "@/data/rehearsals";
import type {Pack} from "@/lib/packs";
import type {LanguageTools} from "../language";
import "./rehearsal.css";

type Props={pack:Pack;slug:string;language:LanguageTools;second?:number|null;group?:boolean};

export default function Rehearsal({pack,slug,language,second,group}:Props){
  const {t,lang,htmlLang}=language;
  const [drafts,edit]=useState<Record<string,string>>({});
  const [show,challenge]=useState(false);
  const [status,notify]=useState<{lang:string;text:string}>();
  const key=pack.cases.find(s=>s===slug)!;
  const lines=rehearsals[key][lang];
  const opening=drafts[lang]??lines[2];
  const reply=drafts[lang+"-reply"]??lines[4];
  function field(id:string,title:string,text:string){
    return <label>{title}
      <textarea rows={3} autoComplete="off" spellCheck={false} value={text}
        onChange={e=>{edit({...drafts,[id]:e.target.value});notify(undefined)}}/>
    </label>
  }
  async function copy(){
    try{
      await navigator.clipboard.writeText(show?[opening,reply].join("\n\n"):opening);
      notify({lang,text:t("Copied.","कॉपी हो गया।","Copy ho gaya.")});
    }catch{notify({lang,text:t("Select the text and copy it manually.","लिखे हुए शब्द चुनकर कॉपी करें।","Text select karke copy karein.")})}
  }
  return <section className="rehearse" lang={htmlLang}>
    <div className="im-label">{t("Conversation practice","बातचीत का अभ्यास","Baatcheet ki practice")}</div>
    {second!=null&&<p>{second===2?t("What would your third option cost each person?","तीसरे विकल्प में किसे क्या खोना पड़ेगा?","Teesre option mein kisko kya khona padega?"):lines[second]}</p>}
    {field(lang,t("One way to start · Make it yours","शुरुआत अपने शब्दों में करें","Apne words mein shuru karein"),opening)}
    {show&&<>
      <p><b>{t("They reply","उनका जवाब","Unka jawaab")}</b> “{lines[3]}”</p>
      {field(lang+"-reply",t("What would you say next?","अब क्या कहेंगे?","Ab kya kahenge?"),reply)}
    </>}
    <small>{t("Indic Mind doesn’t send or save your words. Copy them before leaving.","आपके शब्द न भेजे जाते हैं, न सहेजे जाते हैं। जाने से पहले कॉपी कर लें।","Aapke words send ya save nahi hote. Jaane se pehle copy kar lein.")}</small>
    <div className="practice-buttons">
      {!show&&<button className="im-btn" onClick={()=>{challenge(true);notify(undefined)}}>{t("See their objection","उनकी आपत्ति देखें","Unka objection dekhein")} →</button>}
      <button disabled={!opening.trim()&&(!show||!reply.trim())} className={show?"im-btn":"pilot-link"} onClick={copy}>{show?t("Copy both lines","दोनों पंक्तियाँ कॉपी करें","Dono lines copy karein"):t("Copy line","कॉपी करें","Copy karein")}</button>
      <small role="status">{status?.lang===lang&&status.text}</small>
    </div>
    {!group&&<a href={"#"+pack.cases.find(s=>s!==slug)}>{t("Practise the paired case","इसी विषय पर दूसरा अभ्यास","Doosra case try karein")} →</a>}
    {!group&&<a href={"/groups/?pack="+pack.id+"&lang="+lang}>{t("Run this challenge with a group","समूह के साथ खेलें","Group ke saath khelein")} →</a>}
  </section>
}
