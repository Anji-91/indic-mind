"use client";
import {useEffect,useRef,useState} from "react";
import {sourceFor} from "@/lib/campaign";
import {usePathname} from "next/navigation";

export async function submit(data:object,key?:string){
  const response=await fetch("/api/pilot/",{
    method:"POST",keepalive:"kind" in data && data.kind==="complete",referrerPolicy:"strict-origin",cache:"no-store",credentials:"omit",
    headers:{"Content-Type":"application/json",...(key?{Authorization:"Bearer "+key}:{})},
    body:JSON.stringify(data),signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)throw Error(response.status===429?"Too many submissions. Try again tomorrow.":response.status===401?"Check your owner key.":"Could not reach the service. Please try again.");
  return response.json();
}
const consentKey="im.measure";
const visitKey="im.visitor";
const sentKey="im.day";
function dateIndia(){return new Date(Date.now()+19800000).toISOString().slice(0,10)}
const consentVersion="visits-and-sources-v2";
const regionKey="im.includeIndia";
let landing="";
function source(){
  return landing||=sourceFor(location.pathname,location.search,location.hash);
}
function context(){return {source:source(),region:localStorage.getItem(regionKey)==="yes"?"in":"unknown"}}
// Set visibility before the page below is painted. This never opts anyone in.
const showConsent=`try{
  const prior=localStorage.getItem("${consentKey}");
  if(prior!=="no"&&prior!=="${consentVersion}")document.getElementById("visit-prompt").hidden=false;
}catch{}`;
export function countCompletion(){
  try{
    if(localStorage.getItem(consentKey)!==consentVersion)return;
    const id=localStorage.getItem(visitKey)??crypto.randomUUID();
    localStorage.setItem(visitKey,id);
    void submit({kind:"complete",id,...context()}).catch(()=>{/* Counting is optional. */});
  }catch{/* Storage may be blocked. */}
}
function track(workbook:boolean){
  if(document.visibilityState!=="visible"||localStorage.getItem(consentKey)!==consentVersion)return;
  const day=dateIndia();
  const sent=localStorage.getItem(sentKey);
  if(sent===day+"-preview"||(!workbook&&sent===day))return;
  const id=localStorage.getItem(visitKey)??crypto.randomUUID();
  localStorage.setItem(visitKey,id);
  submit({kind:"visit",id,workbook,...context()}).then(result=>{
    if(localStorage.getItem(visitKey)!==id)return;
    const preview=result.day+"-preview";
    if(localStorage.getItem(sentKey)!==preview)localStorage.setItem(sentKey,workbook?preview:result.day);
  }).catch(()=>{/* Optional measurement never blocks a reading. */});
}

export function Pilot({children}:{children:React.ReactNode}){
  const path=usePathname();
  const owner=path.startsWith("/owner");
  const [choice,setChoice]=useState<string|null>(null);
  const [india,setIndia]=useState(false);
  const [storageError,setStorageError]=useState(false);
  const settings=useRef<HTMLDialogElement>(null);
  const feedback=useRef<HTMLDialogElement>(null);
  const [category,setCategory]=useState("Suggestion");
  const [message,setMessage]=useState("");
  const [result,setResult]=useState("");
  const [pending,setPending]=useState(false);
  const [sent,setSent]=useState(false);
  const requestId=useRef("");
  useEffect(()=>{
    if(owner)return;
    function update(){
      try{
        source();
        const value=localStorage.getItem(consentKey);
        if(value===consentVersion)setIndia(localStorage.getItem(regionKey)==="yes");
        setChoice(value===consentVersion?"yes":value==="no"?"no":"ask");
        track(path.startsWith("/workbook"));
      }catch{setStorageError(true);setChoice("no")}
    }
    update();
    const timer=setInterval(update,60000);
    window.addEventListener("storage",update);
    document.addEventListener("visibilitychange",update);
    return ()=>{
      clearInterval(timer);
      window.removeEventListener("storage",update);
      document.removeEventListener("visibilitychange",update);
    };
  },[path,owner]);
  if(owner)return children;
  function decide(value:"yes"|"no"){
    try{
      if(value==="yes"){
        if(localStorage.getItem(consentKey)!==consentVersion||india!==(localStorage.getItem(regionKey)==="yes")){
          localStorage.removeItem(visitKey);localStorage.removeItem(sentKey);
        }
        localStorage.setItem(regionKey,india?"yes":"no");
      }else{localStorage.removeItem(regionKey);setIndia(false)}
      localStorage.setItem(consentKey,value==="yes"?consentVersion:"no");
      if(value==="no"){
        localStorage.removeItem(visitKey);
        localStorage.removeItem(sentKey);
      }else track(path.startsWith("/workbook"));
      setChoice(value);
    }catch{setChoice("no");setStorageError(true)}
    settings.current?.close();
  }
  async function send(){
    if(!message.trim()||pending)return;
    setPending(true);setResult("");
    try{
      requestId.current ||= crypto.randomUUID();
      await submit({kind:"feedback",id:requestId.current,category,message:message.trim()});
      setSent(true);setMessage("");requestId.current="";
    }catch(e){setResult(e instanceof Error?e.message:"Could not send. Your draft is here.")}
    finally{setPending(false)}
  }
  const controls=<div className="pilot-row">
    <button className="im-btn outline" onClick={()=>decide("no")}>No thanks</button>
    <button className="im-btn" disabled={storageError} onClick={()=>decide("yes")}>Allow counting</button>
  </div>;
  const region=<label className="region-opt"><input type="checkbox" checked={india} onChange={e=>setIndia(e.target.checked)}/> I’m in India and want to be counted in India totals (optional)</label>;
  function showFeedback(){setSent(false);setResult("");feedback.current?.showModal()}
  const learning = path==="/" || path.startsWith("/learn") || path.startsWith("/lab") || path.startsWith("/community") || /^\/(profile|stories)\b/.test(path);
  return <>
    {learning && children}
    {(choice===null||choice==="ask")&&<aside id="visit-prompt" hidden={choice===null} suppressHydrationWarning className="consent" aria-label="Optional visit counting">
      {choice===null&&<script dangerouslySetInnerHTML={{__html:showConsent}}/>}
      <div className="im-wrap">
        <div><p><strong>Count my visits?</strong> A random ID counts repeat play, workbook visits and campaign sources. No choices. <button className="pilot-link" onClick={()=>settings.current?.showModal()}>Details</button></p>{region}</div>
        {controls}
      </div>
    </aside>}
    {!learning && children}
    <div className="im-wrap pilot-links">
      <button id="open-feedback" onClick={showFeedback}>Give feedback</button>
      <button onClick={()=>settings.current?.showModal()}>Privacy &amp; visit settings</button>
    </div>
    <button className={"feedback-tab"+(learning?" course-feedback":"")} aria-label="Send feedback" onClick={showFeedback}>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 4h16v13H9l-5 4zM8 9h8m-8 4h5"/></svg>
      Feedback
    </button>
    <dialog className="pilot-dialog" ref={settings} aria-labelledby="privacy-title">
      <button className="pilot-x" onClick={()=>settings.current?.close()} aria-label="Close privacy settings">×</button>
      <h2 id="privacy-title">Your privacy</h2>
      <p>Visit counting is optional. If you allow it, we store a random ID on this browser. We keep a coded version on the server with the date in India and whether you finished a dilemma, group round or friend challenge, or opened the workbook. We use these dates to count returns. We also keep the first recognised campaign code and your optional India selection for up to 90 days. No location lookup. Changing that selection starts a new browser ID. Visit counting excludes choices and dilemma titles. We don’t send notebook entries, searches or Council questions.</p>
      <p>Choosing no stops future counting and clears your local visit ID. You can change this in the footer. Earlier counts remain until they expire.</p>
      <p>Feedback sends the category, your message and a submission ID. Feedback and visit records expire after 90 days and are cleared on a subsequent service request. We use short-lived request limits to reduce spam. Our hosting provider may process network logs.</p>
      <p>Saved rounds stay in this browser. Opening poll results sends the dilemma and any saved ballot code. Voting adds your two choices for 90 days. You can withdraw with that browser code. Challenge links share five choices with anyone holding the link for seven days. Clearing browser storage loses your removal keys.</p>
      <p>Private group links work for anyone with the link for seven days. Submitting shares two choices with a separate random code. Group members who submit and the organiser see only aggregate results after five responses. Closing a group deletes its responses. Link holders can forward links.</p>
      <p>Stories, updates and predictions are linked to your account. Approved text appears publicly without your nickname. Predictions contribute to totals. Stories and predictions expire 90 days after the follow-up date. Expired records are cleared on subsequent requests.</p>
      <p>Community posts and replies are public under your nickname for seven days and removed from the server after 90 days. Account details and forecasts stay until account deletion. Signing in sets a 30-day cookie. Sharing choices in the Decision Room requires a separate publish action.</p>
      {region}
      <p><b>{storageError?"Browser storage unavailable. Counting is off.":choice==="yes"?"Visit counting is on.":"Visit counting is off."}</b></p>
      {controls}
    </dialog>
    <dialog className="pilot-dialog" ref={feedback} aria-labelledby="feedback-title">
      <button className="pilot-x" onClick={()=>feedback.current?.close()} aria-label="Close feedback">×</button>
      <h2 id="feedback-title">{sent?"Thank you for helping":"Give feedback"}</h2>
      {sent?<><p role="status">Your feedback reached the Indic Mind team.</p><button className="im-btn" onClick={()=>feedback.current?.close()}>Back to reading</button></>:
      <form onSubmit={e=>{e.preventDefault();void send()}}>
        <label>What’s this about?
          <select value={category} disabled={pending} onChange={e=>{setCategory(e.target.value);requestId.current=""}}>
            {["Suggestion","Reading correction","Bug","Something I liked"].map(c=><option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Your message<textarea required maxLength={1200} rows={5} disabled={pending} value={message} placeholder="What helped or got in the way?" onChange={e=>{setMessage(e.target.value);requestId.current="";setResult("")}}/></label>
        <small>{message.length}/1200 · Include the reading title if helpful. Leave out personal details. Feedback is shared with the site owner for up to 90 days.</small>
        {result&&<p role="alert">{result}</p>}
        <button className="im-btn" disabled={pending||!message.trim()}>{pending?"Sending…":"Send feedback"}</button>
      </form>}
    </dialog>
  </>;
}
