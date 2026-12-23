"use client";
import {useState} from "react";
import {send,message} from "../community/service";
import type {Story} from "../stories/stories";

export function CaseModeration({admin}:{admin:string}){
  const [items,set]=useState<Story[]>(),[busy,wait]=useState(false),[error,warn]=useState("");
  async function review(id?:string,action?:string){
    if(action==="remove"&&!confirm("Permanently delete the story and its predictions?"))return;
    wait(true);warn("");
    try{set(await send<Story[]>({kind:"caseReview",id,action},admin))}
    catch(e){warn(message(e))}
    finally{wait(false)}
  }
  return <section>
    <h2>Community stories</h2>
    <p>Check both submissions for identifying details or harmful content. Approve only clear yes/no questions with a future deadline. Remove expired submissions. Rejecting an update allows a rewrite.</p>
    <button disabled={busy} className="im-btn outline" onClick={()=>void review()}>{items?"Refresh stories":"Review stories"}</button>
    {error&&<p role="alert">{error}</p>}
    {items&&!items.length&&<p>No stories to review.</p>}
    {items?.map(s=><article key={s.id}>
      <b>{s.due} · {s.published?"Published":!s.approved?"Pending":s.result?"Pending update":"Open"}</b>
      <p>{s.scene}</p><b>{s.question}</b>
      {s.result&&<p>{s.result} · {s.reflection}</p>}
      <div className="pilot-row">
        {!s.approved&&<button disabled={busy} className="pilot-link" onClick={()=>void review(s.id,"approve")}>Approve story</button>}
        {s.result&&!s.published&&<>
          <button disabled={busy} className="pilot-link" onClick={()=>void review(s.id,"publish")}>Publish update</button>
          <button disabled={busy} className="pilot-link" onClick={()=>void review(s.id,"rejectUpdate")}>Reject update</button></>}
        <button disabled={busy} className="pilot-link" onClick={()=>void review(s.id,"remove")}>Remove story</button>
      </div>
    </article>)}
  </section>
}
