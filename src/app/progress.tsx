"use client";
import {useEffect,useState} from "react";
type Entry={slug:string;title:string;topic:string};

function read(lessons:Entry[],key:string){
  const data:unknown=JSON.parse(localStorage.getItem(key)??"[]");
  if(!Array.isArray(data)) throw Error();
  return lessons.map(item=>item.slug).filter(slug=>data.includes(slug));
}
export function useProgress(lessons:Entry[],key="indic-mind:completed"){
  const [done,setDone]=useState<string[]>([]);
  const [error,setError]=useState(false);
  useEffect(()=>{
    function update(){
      try{setDone(read(lessons,key));setError(false)}
      catch{setError(true)}
    }
    update();
    window.addEventListener("storage",update);
    window.addEventListener("pageshow",update);
    return ()=>{window.removeEventListener("storage",update);window.removeEventListener("pageshow",update)};
  },[lessons,key]);
  function toggle(slug?:string){
    try{
      const previous=read(lessons,key);
      const next=slug?(previous.includes(slug)?previous.filter(id=>id!==slug):[...previous,slug]):[];
      if(next.length)localStorage.setItem(key,JSON.stringify(next));
      else localStorage.removeItem(key);
      setDone(next);setError(false);
    }catch{setError(true)}
  }
  return {done,toggle,error};
}
export function Progress({slug,topic,lessons}:{slug:string;topic:string;lessons:Entry[]}){
  const {done,toggle,error}=useProgress(lessons);
  const path=lessons.filter(item=>item.topic===topic);
  const position=path.findIndex(item=>item.slug===slug);
  const next=[...path.slice(position+1),...path.slice(0,position)].find(p=>!done.includes(p.slug));
  return <div className="track">
    <button className="im-btn outline" aria-pressed={done.includes(slug)} onClick={()=>toggle(slug)}>
      {done.includes(slug)?"✓ Completed · Undo":"Mark as complete"}
    </button>
    <small role="status">{error?"Progress storage is unavailable. You can still read every lesson.":path.filter(p=>done.includes(p.slug)).length+" of "+path.length+" in "+topic+" · Progress saved only on this browser when marked."}</small>
    {next && <a className="im-next" href={"/wisdom/"+next.slug+"/"}>Next in {topic} · {next.title} →</a>}
    <a className="im-next" href={"/paths/#"+topic}>View my path →</a>
  </div>
}
