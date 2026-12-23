"use client";
import {useEffect,useState} from "react";
import type {Forecast} from "@/lib/room-types";
import {dateLabel,send,message} from "./service";

export function Prediction({alias,join}:{alias:string|null;join:()=>void}) {
  const [forecast,setForecast]=useState<Forecast>();
  const [estimate,setEstimate]=useState(50);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function load(week?:string){
    setBusy(true);setError("");
    try{
      if(week)await send({kind:"predict",week,chance:estimate,as:alias});
      setForecast(await send<Forecast>({kind:"forecast"}));
    }catch(e){setError(message(e))}
    finally{setBusy(false)}
  }
  useEffect(()=>{void load()},[alias]);
  const event=forecast?.event;
  return <>
    {error&&<p role="alert">{error} <button className="pilot-link" onClick={()=>void load()}>Reload</button></p>}
    {!forecast&&busy&&<p role="status">Opening the weekly forecast…</p>}
    {forecast&&event&&<>
      <section className="decision-card">
        <div className="im-label">Week of {dateLabel(event.week)} · Weather</div>
        <h2>Will {event.city} get at least 1 mm of precipitation on {dateLabel(event.target)}?</h2>
        <p>Use the full calendar day in Indian Standard Time, even for cities abroad. Forecasts lock at the start of {dateLabel(event.target)} IST.</p>
        {forecast.chance===null?<>
          <label className="circle-probability">Your probability <strong>{estimate}%</strong>
            <input type="range" min={0} max={100} value={estimate} disabled={busy} aria-valuetext={estimate+" percent"} onChange={e=>setEstimate(Number(e.target.value))}/>
          </label>
          <div className="circle-meta"><span>0% · No</span><span>100% · Yes</span></div>
          <small>One entry per account. Once submitted it cannot be changed. We show the group average after five forecasts.</small>
          <button className="im-btn" disabled={busy} onClick={()=>alias?void load(event.week):join()}>
            {alias?"Lock in "+estimate+"%":"Join to forecast"}
          </button>
        </>:<div className="circle-twist">
          <h3>Your forecast is locked at {forecast.chance}%.</h3>
          <p>{forecast.average===null?"Group average appears after five forecasts.":"The group average is "+forecast.average.toFixed(1)+"%."} {forecast.count} {forecast.count===1?"entry":"entries"} so far.</p>
          <button className="pilot-link" disabled={busy} onClick={()=>void load()}>Refresh results</button>
        </div>}
        <details>
          <summary>How this resolves</summary>
          <p>We use the first available ERA5 daily total we retrieve for {event.latitude}°, {event.longitude}° from {dateLabel(event.ready)} onward. The estimate is for a grid cell, so a rain gauge in the city may differ. If data is missing, the result stays pending.</p>
          <a href={event.source} target="_blank" rel="noreferrer">Check the archive after that date ↗</a>
        </details>
        <small>Weather data by <a href="https://open-meteo.com/">Open-Meteo</a> · ERA5 from Copernicus · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
      </section>
      <section className="circle-discussion">
        <h2>My forecast history</h2>
        {forecast.meanScore!==null&&<p>Mean Brier score <b>{forecast.meanScore.toFixed(4)}</b> across {forecast.resolved} resolved. Lower is better.</p>}
        {!forecast.history.length&&<p>{alias?"Your past predictions will appear here when the next week begins.":"Sign in to see your previous forecasts."}</p>}
        {forecast.history.map(h=><article key={h.week}>
          <b>{h.city} · {h.target} · {h.chance}%</b>
          <p>{h.mm===null?"Pending · Check from "+h.ready:h.mm+" mm · "+(h.mm>=1?"Yes":"No")+" · Brier score "+h.score?.toFixed(4)}</p>
          <a href={h.source} target="_blank" rel="noreferrer">View source ↗</a>
        </article>)}
      </section>
    </>}
  </>;
}
