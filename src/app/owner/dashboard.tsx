"use client";
import {useEffect,useRef,useState} from "react";
import {submit} from "../pilot";
import {CaseModeration} from "./cases";
import {Moderation} from "./moderation";
import type {Reach} from "@/lib/campaign";
import {Growth} from "./growth";

type Day={day:string;finished:number;revisited:number|null;repeated:number|null;readers:number;returning:number;consecutive:number;previews:number;interest:number};
type Report={reach:Reach;channel:string;days:Day[];feedback:{id:string;created:string;category:string;message:string}[];interest90:number;feedback90:number};
function rate(count:number|null,total:number){
  if(count===null)return "Pending";
  if(!total)return "—";
  return count+" / "+total+" ("+Math.round(100*count/total)+"%)";
}
const format=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"});
export default function Dashboard(){
  const token=useRef("");
  const [data,setData]=useState<Report|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [updated,setUpdated]=useState("");
  const [confirm,setConfirm]=useState("");
  useEffect(()=>{
    function lock(){
      token.current="";
      setData(null);
      setConfirm("");
      setError("");
    }
    window.addEventListener("pagehide",lock);
    return ()=>window.removeEventListener("pagehide",lock);
  },[]);
  async function refresh(remove?:string){
    if(busy)return;
    setBusy(true);setError("");
    try{
      if(remove)await submit({kind:"delete",id:remove},token.current);
      setConfirm("");
      const report=await submit({kind:"report"},token.current);
      if(token.current)setData(report);
      setUpdated(format.format(new Date()));
    }catch(e){setError(e instanceof Error?e.message:"Unable to load report.")}
    finally{setBusy(false)}
  }
  const today=data?.days[0];
  const yesterday=data?.days[1];
  return <main className="im im-wrap owner">
    <div className="im-label">Private · Indic Mind</div>
    <h1>Reader insights</h1>
    {error&&<p role="alert">{error}</p>}
    {!data&&<form className="owner-login" onSubmit={e=>{
      e.preventDefault();
      token.current=String(new FormData(e.currentTarget).get("key")??"").trim();
      void refresh();
    }}>
      <label>Owner key<input name="key" type="password" required autoComplete="off"/></label>
      <button disabled={busy} className="im-btn">{busy?"Loading…":"Open dashboard"}</button>
    </form>}
    {data&&today&&yesterday&&<>
      <div className="pilot-row"><span>Updated {updated} IST</span>
        <button disabled={busy} className="im-btn outline" onClick={()=>refresh()}>Refresh</button>
        <button disabled={busy} className="pilot-link" onClick={()=>{token.current="";setData(null);setError("");setConfirm("")}}>Lock dashboard</button>
      </div>
      <div className="owner-grid owner-summary">
        <div><span>Players</span><strong>{today.finished}</strong>finished today</div>
        <div><span>Yesterday’s finishers</span><strong>{rate(yesterday.revisited,yesterday.finished)}</strong>back today so far</div>
        <div><span>Free workbook</span><strong>{today.previews}</strong>readers today</div>
      </div>
      <p>{yesterday.finished?yesterday.repeated+" of "+yesterday.finished+" browsers that finished yesterday also finished today.":"No completions recorded yesterday. Next-day rates appear once there are finishers to follow."}</p>
      <div className="owner-grid">
        {[
          ["Readers today",today.readers],["Returning today",today.returning],["Also here yesterday",today.consecutive],
          ["Workbook visits today",today.previews],["Players yesterday",yesterday.finished],["Feedback · 90 days",data.feedback90]
        ].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </div>
      <Growth reach={data.reach} channel={data.channel} admin={token.current}/>
      <Moderation admin={token.current}/>
      <CaseModeration admin={token.current}/>
      <h2>Next-day returns · 30 days</h2>
      <p>One finish per consenting browser per India date. Finishing means choosing twice in a daily, archive or group dilemma, or completing five friend challenge questions including any guesses. Before this update only daily and archive rounds counted.</p>
      <p>“Back” includes any site visit. “Finished again” requires another completed round. Yesterday’s rates can change until midnight IST. A dash means no recorded finishers.</p>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Next-day returns">
        <table><thead><tr>{["Finished on · IST","Finishers","Back next day","Finished again next day"].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{data.days.map((d,i)=><tr key={d.day}><th scope="row">{d.day}{i===1?" · in progress":""}</th><td>{d.finished}</td><td>{rate(d.revisited,d.finished)}</td><td>{rate(d.repeated,d.finished)}</td></tr>)}</tbody>
        </table>
      </div>
      <h2>Readers &amp; workbook · 30 days</h2>
      <p>Days start at midnight in India. Each consenting browser counts once per day. Returning means seen on an earlier day within the retained 90 days. “Also yesterday” counts those seen on both days. Workbook visits are a subset of readers.</p>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Daily reader counts">
        <table><thead><tr>{["Date · IST","Readers","Returning","Also yesterday","Workbook visits"].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{data.days.map(d=><tr key={d.day}><th scope="row">{d.day}</th><td>{d.readers}</td><td>{d.returning}</td><td>{d.consecutive}</td><td>{d.previews}</td></tr>)}</tbody>
        </table>
      </div>
      <h2>Feedback</h2>
      <p>{data.feedback.length?"Latest "+data.feedback.length+" of "+data.feedback90+" messages in the last 90 days.":"No feedback received in the last 90 days."}</p>
      {data.feedback.map(f=><article key={f.id}>
        <strong>{f.category}</strong> · {format.format(new Date(f.created))} IST
        <p>{f.message}</p>
        {confirm!==f.id?<button className="pilot-link" onClick={()=>setConfirm(f.id)}>Delete</button>:
          <div className="pilot-row">Permanently remove this message?
            <button disabled={busy} onClick={()=>refresh(f.id)}>Delete permanently</button>
            <button disabled={busy} onClick={()=>setConfirm("")}>Cancel</button>
          </div>}
      </article>)}
    </>}
  </main>
}
