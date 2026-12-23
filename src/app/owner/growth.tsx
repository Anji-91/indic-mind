"use client";
import {useState} from "react";
import {submit} from "../pilot";
import {sourceCode,type Reach,type Totals} from "@/lib/campaign";

function ratio(n:number,d:number){
  return d?n+" / "+d+" ("+Math.round(100*n/d)+"%)":"—";
}
function Counts({label,row}:{label:string;row:Totals}){
  return <tr><th scope="row">{label}</th><td>{row.visitors}</td><td>{row.players}</td>
    <td>{ratio(row.repeat,row.players)}</td><td>{row.week}</td><td>{ratio(row.returned,row.eligible)}</td></tr>
}

export function Growth({reach,channel,admin}:{reach:Reach;channel:string;admin:string}){
  const [state,set]=useState(""),[code,tag]=useState("club01");
  const link=sourceCode.test(code)?location.origin+"/dilemma/?src="+code:"";
  return <>
    <h2>Repeat players · Last 30 days</h2>
    <p>One consenting browser counts once. A repeat player finished a round on at least two different days in IST. India is self-reported and included in the total.</p>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Campaign results">
      <table><thead><tr>{["Audience","Visitors","Players","Repeat players","Played in last 7 days","Returned within 7 days"].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody><Counts label="All" row={reach.all}/><Counts label="India" row={reach.india}/>
          {reach.sources.map(r=><Counts key={r.source} label={r.source} row={r}/>)}</tbody>
      </table>
    </div>
    <p>The last column uses the first finish in this window and requires seven complete follow-up days. A dash means no eligible players. Attribution uses the first campaign code recorded with consent. Older traffic may be unknown.</p>
    <details className="campaign-settings"><summary>Make a campaign link</summary>
      <label>Source code<input value={code} onChange={e=>tag(e.target.value.toLowerCase())}/></label>
      <p>Use club, campus, creator, alumni, partner, reel, instagram, youtube, whatsapp, linkedin or newsletter with up to three digits. Don’t identify individuals.</p>
      {link?<label>Copy this link<input readOnly value={link} onFocus={e=>e.target.select()}/></label>:<p role="alert">Choose a valid code.</p>}
    </details>
    <details className="campaign-settings"><summary>WhatsApp Channel</summary>
      <form onSubmit={async e=>{
        e.preventDefault();
        const value=String(new FormData(e.currentTarget).get("url")).trim().split("?")[0].replace(/\/$/,"");
        if(value&&!/^https:\/\/whatsapp\.com\/channel\/[a-zA-Z0-9_-]{10,80}$/.test(value)){
          set("Use the official https://whatsapp.com/channel/ link.");return;
        }
        set("Saving…");
        try{await submit({kind:"configure",channel:value},admin);set(value?"Follow link published.":"Follow link removed.")}
        catch{set("Couldn’t update the channel. Check the link and try again.")}
      }}>
        <label>Public channel URL<input name="url" type="url" defaultValue={channel} placeholder="https://whatsapp.com/channel/…"/></label>
        <p>Use your official channel. Leave blank to hide the link. You publish updates yourself in WhatsApp.</p>
        <button className="im-btn outline" disabled={state==="Saving…"}>Save channel</button>
        <p role="status">{state}</p>
      </form>
    </details>
  </>
}
