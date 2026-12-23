"use client";
import {useState} from "react";
import {send,message} from "../community/service";
import type {Review} from "@/lib/room-types";

export function Moderation({admin}:{admin:string}){
  const [queue,setQueue]=useState<Review[]>();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function update(action?:string,id?:string){
    if(busy)return;
    if(action&&["suspend","dismiss"].includes(action)&&!window.confirm(action==="suspend"?"Hide this member’s contributions and stop new posts?":"Clear all reports on this post?"))return;
    setBusy(true);setError("");
    try{setQueue(await send<Review[]>(action?{kind:"moderate",action,id}:{kind:"queue"},admin))}
    catch(e){setError(message(e))}
    finally{setBusy(false)}
  }
  return <section>
    <h2>Community moderation</h2>
    <p>Reported posts come first. Hiding a post also hides its replies. Pausing a member hides their contributions and blocks posting.</p>
    <button className="im-btn outline" disabled={busy} onClick={()=>void update()}>{queue?"Refresh community":"Review community"}</button>
    {error&&<p role="alert">{error}</p>}
    {queue&&!queue.length&&<p>No posts to review.</p>}
    {queue?.map(post=><article key={post.id}>
      <b>@{post.alias} · {post.day} {post.hidden?"· Hidden":""} {post.suspended?"· Paused":""}</b>
      {post.reports&&<p>Reported for {post.reports}</p>}
      <p>{post.body}</p>
      <div className="pilot-row">
        <button disabled={busy} className="pilot-link" onClick={()=>void update(post.hidden?"restore":"hide",post.id)}>{post.hidden?"Restore post":"Hide post"}</button>
        {post.reports&&<button disabled={busy} className="pilot-link" onClick={()=>void update("dismiss",post.id)}>Dismiss reports</button>}
        <button disabled={busy} className="pilot-link" onClick={()=>void update(post.suspended?"reinstate":"suspend",post.id)}>{post.suspended?"Reinstate member":"Pause member"}</button>
      </div>
    </article>)}
  </section>;
}
