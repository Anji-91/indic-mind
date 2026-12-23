"use client";
import {useEffect,useRef,useState} from "react";
import {send,message} from "./service";

export function Account({alias,close,refresh}:{alias:string|null;close:()=>void;refresh:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [mode,setMode]=useState(alias?"profile":"join");
  const [key,setKey]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [copied,setCopied]=useState(false);
  useEffect(()=>{dialog.current?.showModal()},[]);
  function switchTo(value:string){setMode(value);setError("")}
  async function request(data:object){
    if(busy)return;
    setBusy(true);setError("");
    try{
      const result=await send<{key?:string}>(data);
      if(result.key){setKey(result.key);setMode("key")}
      else close();
      refresh();
    }catch(e){setError(message(e))}
    finally{setBusy(false)}
  }
  return <dialog ref={dialog} className="pilot-dialog circle-account" aria-labelledby="account-title"
    onCancel={e=>{e.preventDefault();if(!busy&&mode!=="key")close()}}>
    {mode!=="key"&&<button className="pilot-x" aria-label="Close" disabled={busy} onClick={close}>×</button>}
    <h2 id="account-title">{{join:"Join the community",login:"Welcome back",key:"Save your access key",profile:alias,erase:"Delete your account?"}[mode]}</h2>
    {mode==="join"&&<>
      <p>Choose a public nickname. Your posts and replies will appear under this name.</p>
      <form onSubmit={e=>{
        e.preventDefault();
        void request({kind:"join",alias:new FormData(e.currentTarget).get("alias")});
      }}>
        <label>Nickname<input name="alias" required minLength={3} maxLength={20} placeholder="e.g. BanyanReader" autoComplete="off"/></label>
        <small>Use 3–20 letters, numbers or underscores. Start with a letter. Keep real names and contact details private.</small>
        <label className="circle-agree"><input type="checkbox" required/> I’ll challenge ideas respectfully and keep personal details out of the discussion.</label>
        <button className="im-btn" disabled={busy}>Create free account</button>
      </form>
      <button className="pilot-link" disabled={busy} onClick={()=>switchTo("login")}>Already joined? Sign in</button>
    </>}
    {mode==="key"&&<>
      <p>This is your only way back in after signing out. Save it in a password manager. Anyone with this key can access your account.</p>
      <input aria-label="Private access key" value={key} readOnly onFocus={e=>e.target.select()}/>
      <button className="pilot-link" onClick={async()=>{
        try{await navigator.clipboard.writeText(key);setCopied(true)}
        catch{setError("Select and copy the key manually.")}
      }}>{copied?"Copied":"Copy private key"}</button>
      <small>We can’t recover this key. Never post it or send it to anyone.</small>
      <button className="im-btn" onClick={close}>I’ve saved my key</button>
    </>}
    {mode==="login"&&<>
      <form onSubmit={e=>{
        e.preventDefault();
        void request({kind:"login",key:String(new FormData(e.currentTarget).get("key")).trim()});
      }}>
        <label>Private access key<input name="key" type="password" autoComplete="current-password" required/></label>
        <small>Use the key you saved when joining. Lost keys can’t be recovered. Your session lasts 30 days.</small>
        <button className="im-btn" disabled={busy}>Sign in</button>
      </form>
      <button className="pilot-link" disabled={busy} onClick={()=>switchTo("join")}>Create a new account</button>
    </>}
    {mode==="profile"&&<>
      <p>Your nickname is public. Forecast history belongs to this account. Your notebook and learning progress stay on this browser, even after sign-out.</p>
      <div className="pilot-row">
        <button className="im-btn" disabled={busy} onClick={()=>void request({kind:"logout"})}>Sign out</button>
        <button className="pilot-link" disabled={busy} onClick={()=>switchTo("erase")}>Delete account</button>
      </div>
    </>}
    {mode==="erase"&&<form onSubmit={e=>{
      e.preventDefault();
      void request({kind:"erase",confirm:new FormData(e.currentTarget).get("confirm")});
    }}>
      <p>This permanently removes your account, forecasts, stories, predictions, reports, posts and the replies under your posts. Local notebook entries stay on this device.</p>
      <label>Type {alias} to confirm<input name="confirm" autoComplete="off" required/></label>
      <button className="im-btn" disabled={busy}>Delete permanently</button>
    </form>}
    {error&&<p role="alert">{error}</p>}
  </dialog>;
}
