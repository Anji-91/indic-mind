"use client";
import {useEffect,useState} from "react";

export function Follow(){
  const [channel,set]=useState("");
  useEffect(()=>{
    fetch("/api/pilot/",{credentials:"omit",referrerPolicy:"no-referrer"}).then(r=>r.json()).then(({channel})=>{
      if(/^https:\/\/whatsapp\.com\/channel\/[a-zA-Z0-9_-]{10,80}$/.test(channel))set(channel);
    }).catch(()=>{});
  },[]);
  return channel?<p><a href={channel} target="_blank" rel="noreferrer">Follow Indic Mind on WhatsApp ↗</a></p>:null;
}
