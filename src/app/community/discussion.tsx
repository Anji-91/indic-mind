"use client";

import {indiaIndex} from "@/lib/round-clock";
import {useEffect,useState} from "react";
import {reasons,replyKinds,type Room,type Entry} from "@/lib/room-types";
import {dateLabel,message,send} from "./service";

type Props={room:Room; join:()=>void; refresh:()=>Promise<void>; busy:boolean};

export function Discussion({room,join,refresh,busy}:Props){
  const [first,setFirst]=useState<number>();
  const [second,setSecond]=useState<number>();
  useEffect(()=>{
    if(room.day!==room.today)return;
    try{
      const data=JSON.parse(sessionStorage.getItem("indic:discuss")??"null");
      sessionStorage.removeItem("indic:discuss");
      if(data?.slug===room.slug&&data.day===indiaIndex()&&[0,1,2].includes(data.first)&&[0,1,2].includes(data.second)){
        setFirst(data.first);setSecond(data.second);
        if(!room.posts)void refresh();
      }
    }catch{}
  },[room.day,room.today,room.slug]);
  const [draft,setDraft]=useState("");
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  const current=room.day===room.today;
  const threads=room.posts?.filter(p=>!p.parent)??[];
  const mine=threads.find(p=>p.mine);
  const canShare=current&&!mine&&!room.suspended;
  const complete=first!==undefined&&second!==undefined;
  const showTwist=first!==undefined||!!room.posts;
  async function publish(){
    setError("");setPending(true);
    try{
      await send({kind:"post",as:room.alias,day:room.day,first,second,body:draft});
      setDraft("");await refresh();
    }catch(e){setError(message(e))}
    finally{setPending(false)}
  }
  return <>
    <section className="decision-card">
      <div className="circle-meta">
        <span className="im-label">{current?"Today":dateLabel(room.day)} · {room.topic}</span>
        <small>{current?"Closes at midnight IST":"Read only"}</small>
      </div>
      <h2>{room.title}</h2>
      <p className="circle-scene">{room.scene}</p>
      {first!==undefined&&<p className="circle-choice">First choice · {room.choices[first]}</p>}
      {showTwist&&<div className="circle-twist">
        <div className="im-label">One more fact</div>
        <p>{room.twist}</p>
      </div>}
      {canShare&&!complete&&<>
        <h3>{first===undefined?"What would you do?":"What would you do now?"}</h3>
        {room.choices.map((option,i)=><button key={option} className="circle-option"
          disabled={busy} onClick={()=>{
            if(first===undefined)setFirst(i);
            else{setSecond(i);void refresh()}
          }}>
          <span>{String.fromCharCode(65+i)}</span>{option}
        </button>)}
        <small>Your choices stay private until you publish. Pick twice to reveal the discussion.</small>
      </>}
      {canShare&&complete&&<>
        <p className="circle-choice">Final choice · {room.choices[second]}</p>
        <label htmlFor="reason">{first===second?"What would change your mind?":"What shifted your thinking?"}</label>
        <textarea id="reason" rows={4} maxLength={800} value={draft} disabled={pending}
          placeholder="I’m assuming… One detail I’d want to check is…" onChange={e=>setDraft(e.target.value)}/>
        <small>{draft.length}/800 · Both choices and your explanation will be public under {room.alias?"@"+room.alias:"your nickname"}.</small>
        <div className="pilot-row">
          {room.alias?<button className="im-btn" onClick={publish} disabled={pending||busy||draft.trim().length<5}>{pending?"Publishing…":"Publish my reasoning"}</button>:
            <button className="im-btn" onClick={join}>Join to publish</button>}
          <a className="pilot-link" href="#discussion">Read without posting ↓</a>
        </div>
        {error&&<p role="alert">{error}</p>}
      </>}
      {(mine||!current)&&<a className="pilot-link" href={"/wisdom/"+room.slug+"/"}>Compare two philosophers’ perspectives →</a>}
    </section>
    <section id="discussion" className="circle-discussion">
      <div className="circle-meta">
        <h2>Discussion · {room.count}</h2>
        {room.posts&&<button className="pilot-link" disabled={busy} onClick={refresh}>Refresh</button>}
      </div>
      {!room.posts?<p>{complete?<button className="pilot-link" disabled={busy} onClick={refresh}>{busy?"Opening discussion…":"Load discussion"}</button>:"Make your own choice before reading other perspectives."}</p>:
        !threads.length?<p>{current?"No one has posted yet. Which assumption matters most in this case?":"No public posts for this day."}</p>:
        threads.map(post=><article key={post.id}>
          <Message entry={post} room={room} refresh={refresh} join={join}/>
          {room.posts?.filter(p=>p.parent===post.id).map(reply=>
            <div className="circle-reply" key={reply.id}><Message entry={reply} room={room} refresh={refresh} join={join}/></div>)}
        </article>)}
    </section>
  </>;
}

function Message({room,entry,join,refresh}:Omit<Props,"busy">&{entry:Entry}){
  const [mode,setMode]=useState("");
  const [error,setError]=useState("");
  const [pending,setPending]=useState(false);
  const [draft,setDraft]=useState("");
  const [tag,setTag]=useState(replyKinds[0]);
  const [reason,setReason]=useState(reasons[0]);
  const [flagged,setFlagged]=useState(false);
  function pick(action:string){
    if(!room.alias){join();return}
    setError("");setMode(action);
  }
  async function perform(){
    setPending(true);setError("");
    try{
      const data=mode==="reply"?{body:draft,tag,day:room.day}:mode==="flag"?{reason}:{};
      await send({kind:mode,id:entry.id,as:room.alias,...data});
      if(mode==="flag")setFlagged(true);
      setMode("");setDraft("");await refresh();
    }catch(e){setError(message(e))}
    finally{setPending(false)}
  }
  return <>
    <div className="circle-author"><b>@{entry.alias}{entry.mine?" · You":""}</b>
      <small>{new Date(entry.created).toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit"})} IST</small>
    </div>
    <strong>{entry.tag??(entry.first===entry.second?"Kept · "+room.choices[entry.first!]:room.choices[entry.first!]+" → "+room.choices[entry.second!])}</strong>
    <p>{entry.body}</p>
    <div className="pilot-row">
      {!entry.parent&&room.day===room.today&&!room.suspended&&<button className="pilot-link" onClick={()=>pick("reply")}>Reply</button>}
      {entry.mine?<button className="pilot-link" onClick={()=>pick("remove")}>Delete</button>:
        entry.reported||flagged?<small>Reported for review</small>:<button className="pilot-link" onClick={()=>pick("flag")}>Report</button>}
    </div>
    {mode&&<form onSubmit={e=>{e.preventDefault();void perform()}}>
      {mode==="reply"&&<>
        <label>How are you responding?
          <select value={tag} onChange={e=>setTag(e.target.value)}>{replyKinds.map(k=><option key={k}>{k}</option>)}</select>
        </label>
        <label>Public reply as @{room.alias}
          <textarea value={draft} required minLength={5} maxLength={800} rows={3} onChange={e=>setDraft(e.target.value)}/>
        </label>
      </>}
      {mode==="flag"&&<label>Reason for reporting
        <select value={reason} onChange={e=>setReason(e.target.value)}>{reasons.map(k=><option key={k}>{k}</option>)}</select>
      </label>}
      {mode==="remove"&&<p>Delete {entry.parent?"your reply":"your post and every reply to it"} permanently?</p>}
      {error&&<p role="alert">{error}</p>}
      <div className="pilot-row">
        <button disabled={pending} className="im-btn">{{reply:"Post reply",remove:"Delete permanently",flag:"Send report"}[mode]}</button>
        <button disabled={pending} className="pilot-link" type="button" onClick={()=>setMode("")}>Cancel</button>
      </div>
    </form>}
  </>;
}
