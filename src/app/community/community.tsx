"use client";

            <section className="circle-past"><h3>What happened next?</h3><p>Follow real decisions over 30 or 90 days.</p><a href="/stories/">See community stories →</a></section>
import {useEffect,useRef,useState} from "react";
import type {Room} from "@/lib/room-types";
import {Icon} from "../guide";
import {dateLabel,send,message} from "./service";
import {Account} from "./accounts";
import {Discussion} from "./discussion";
import {Prediction} from "./prediction";

export function Community({opening}:{opening:React.ReactNode}){
  const [room,setRoom]=useState<Room>();
  const [account,setAccount]=useState(false);
  const [tab,setTab]=useState("room");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const seq=useRef(0);
  async function load(day?:string,reveal=false) {
    const request=++seq.current;
    setError("");setBusy(true);
    try {
      const value=await send<Room>({kind:"room",day,reveal});
      if(request===seq.current)setRoom(value);
    }catch(e){if(request===seq.current)setError(message(e))}
    finally{if(request===seq.current)setBusy(false)}
  }
  useEffect(()=>{
    function navigate(){setTab(location.hash==="#forecast"?"forecast":"room")}
    function resume(e:PageTransitionEvent){if(e.persisted)void load()}
    navigate();void load();
    window.addEventListener("hashchange",navigate);
    window.addEventListener("pageshow",resume);
    return ()=>{window.removeEventListener("hashchange",navigate);window.removeEventListener("pageshow",resume)};
  },[]);
  const join=()=>setAccount(true);
  return <div className="im-wrap circle-main">
    <div className="circle-bar">
      <nav aria-label="Community">
        <a href="#room" aria-current={tab==="room"?"page":undefined}>Decision Room</a>
        <a href="/groups/">Private groups</a>
        <a href="#forecast" aria-current={tab==="forecast"?"page":undefined}>Weekly forecast</a>
      </nav>
      {room&&<button className="im-btn" onClick={join}>{room.alias?"@"+room.alias:"Join or sign in"}</button>}
    </div>
    {error&&<p role="alert">{error} <button className="pilot-link" onClick={()=>void load()}>Retry</button></p>}
    {!room&&!error&&opening}
    {room&&<>
      {room.suspended&&<p role="alert">This account is paused. Contact the moderator through feedback.</p>}
      <div className="circle-columns">
        <div>
          <div hidden={tab!=="room"}>
            <Discussion key={room.day} room={room} busy={busy} join={join} refresh={()=>load(room.day,true)}/>
          </div>
          {tab==="forecast"&&<Prediction alias={room.alias} join={join}/>}
        </div>
        <aside>
          {tab==="room"?<>
            <section className="circle-aside">
              <div className="im-label"><Icon name="sun"/>This week</div>
              <h2>How likely is rain?</h2>
              <p>Estimate the odds, compare with the group and check your accuracy over time.</p>
              <a href="#forecast">Make a forecast <Icon name="arrow"/></a>
            </section>
            <section className="circle-past">
              <h3>Recent discussions</h3>
              <select aria-label="Discussion date" value={room.day} disabled={busy}
                onChange={e=>void load(e.target.value)}>
                {Array.from({length:7},(_,i)=>{
                  const day=new Date(Date.parse(room.today)-i*86400000).toISOString().slice(0,10);
                  return <option key={day} value={day}>{i===0?"Today · ":""}{dateLabel(day)}</option>;
                })}
              </select>
            </section>
          </>:<section className="circle-aside">
            <div className="im-label"><Icon name="book"/>Field guide</div>
            <h2>Make a better estimate</h2>
            <p>Start with similar days, adjust for new evidence and learn to read your Brier score.</p>
            <a href="/learn/forecasting/">Forecasting systems <Icon name="arrow"/></a>
          </section>}
          <section className="circle-rules">
            <h3>How we discuss</h3>
            <ul>
              <li>Explain the assumption behind your choice.</li>
              <li>Question an idea without judging the person.</li>
              <li>Keep names and personal details private. Report harmful posts.</li>
            </ul>
            <details><summary>Privacy &amp; retention</summary>
              <p>Shared choices, nicknames, messages and replies are public. Discussions stay open to read here for seven days. The server removes posts and reports after 90 days on its next daily cleanup.</p>
              <p>We store your nickname, a verification hash of your key and your forecasts until account deletion. A sign-in cookie lasts 30 days. Visit counting is optional and separate.</p>
              <p>Anyone can report a post after signing in. The owner can review it, hide it or pause the account. Use feedback for appeals.</p>
            </details>
          </section>
        </aside>
      </div>
    </>}
    {account&&room&&<Account alias={room.alias} close={()=>setAccount(false)} refresh={()=>{
      const signingOut=!!room.alias;
      if(signingOut)setRoom(undefined);
      void load(room.day,!!room.posts&&!signingOut);
    }}/>}
  </div>;
}
