"use client";
import "./activities.css";
import {useRef,useState} from "react";

type Card={title:string;lang:string;slug:string;changed:boolean}|{predicted:number;agreed:number}|{played:number;changed:number};

function content(card:Card){
  if("predicted" in card)return ["Friend challenge","I guessed "+card.predicted+" out of 5.","We agreed on "+card.agreed+" of 5 decisions.","How well do you know a friend?","/challenge/?src=card"];
  if("played" in card)return ["My last seven days",card.played+" saved "+(card.played===1?"dilemma":"dilemmas"),"I changed my mind "+card.changed+(card.changed===1?" time.":" times."),"What would change your mind?","/dilemma/?src=card"];
  const url="/dilemma/?src=card&lang="+card.lang+"#"+card.slug;
  if(card.lang==="hi")return ["आज की दुविधा",card.title,card.changed?"मैंने फ़ैसला बदला।":"मेरा फ़ैसला कायम रहा।","आप क्या करेंगे?",url];
  if(card.lang==="hinglish")return ["Aaj ka sawaal",card.title,card.changed?"Maine faisla badla.":"Mera faisla wahi raha.","Aap kya karenge?",url];
  return ["The Daily Dilemma",card.title,card.changed?"I changed my mind.":"I held my position.","Would you do the same?",url];
}

async function paint(lines:string[],host:string){
  const canvas=document.createElement("canvas");
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext("2d");
  if(!ctx)throw Error();
  const pic=new Image();
  pic.src="/art-v1/hills-1120.webp";
  await pic.decode();
  ctx.fillStyle="#fcf6e8";ctx.fillRect(0,0,1080,1350);
  const h=530,scale=Math.max(1080/pic.width,h/pic.height);
  ctx.drawImage(pic,(1080-pic.width*scale)/2,1350-pic.height*scale,pic.width*scale,pic.height*scale);
  const bg=ctx.createLinearGradient(0,790,0,995);
  bg.addColorStop(0,"#fcf6e8");bg.addColorStop(1,"#fcf6e800");
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,995);
  ctx.fillStyle="#124e46";ctx.font="bold 57px Georgia, serif";ctx.fillText("Indic Mind",72,112);
  ctx.strokeStyle="#bd8038";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(72,161);ctx.lineTo(1008,161);ctx.stroke();
  ctx.fillStyle="#9b561e";ctx.font="bold 36px Arial, sans-serif";ctx.fillText(lines[0].toUpperCase(),72,239);
  ctx.fillStyle="#142f2a";
  let title:string[]=[],size=94;
  do{
    ctx.font=size+"px Georgia, serif";
    title=[""];
    for(const word of lines[1].split(" ")){
      const next=(title[title.length-1]+" "+word).trim();
      if(ctx.measureText(next).width>930&&title.at(-1))title.push(word);
      else title[title.length-1]=next;
    }
    if(title.length*size*1.22<=352)break;
    size-=3;
  }while(size>40);
  const top=455-(title.length-1)*size*.61;
  title.forEach((line,i)=>ctx.fillText(line,72,top+i*size*1.22,936));
  ctx.fillStyle="#124e46";ctx.font="bold 50px Arial, sans-serif";ctx.fillText(lines[2],72,686,936);
  ctx.font="43px Georgia, serif";ctx.fillText(lines[3],72,766,936);
  ctx.fillStyle="#124e46";ctx.fillRect(0,1236,1080,114);
  ctx.fillStyle="#fff8e8";ctx.font="36px Arial, sans-serif";ctx.fillText(host,72,1305,928);
  return canvas.toDataURL("image/png");
}

export default function ResultCard(props:Card){
  const lines=content(props);
  const dialog=useRef<HTMLDialogElement>(null);
  const [png,set]=useState(""),[status,warn]=useState("");
  const url=location.origin+lines[4];
  const text=lines[1]+" "+lines[2]+" "+lines[3];
  async function preview(){
    dialog.current?.showModal();warn("");set("");
    try{set(await paint(lines,location.host))}catch{warn("Image unavailable. You can still share the link.")}
  }
  async function share(){
    try{
      const file=new File([await (await fetch(png)).blob()],"indic-mind.png",{type:"image/png"});
      if(!navigator.canShare?.({files:[file]})){warn("Download the PNG and attach it in your favourite app.");return}
      await navigator.share({files:[file],text:text+" "+url});
    }catch(e){if((e as Error).name!=="AbortError")warn("Couldn’t share. Try downloading the PNG.")}
  }
  return <>
    <button className="im-btn outline result-button" onClick={()=>void preview()}>Share result card ↗</button>
    <dialog className="pilot-dialog card-preview" ref={dialog} aria-label="Share result card">
      <button className="pilot-x" aria-label="Close card" onClick={()=>dialog.current?.close()}>×</button>
      <h3>Share your result</h3>
      <p>Only the text shown and a public play link are shared. Your individual answers stay private.</p>
      {png?<img alt={text} src={png}/>:!status&&<small>Drawing your card…</small>}
      <div className="pilot-row">
        {png&&<a className="im-btn" href={png} download="indic-mind.png">Download PNG</a>}
        {png&&typeof navigator.share==="function"&&<button className="pilot-link" onClick={()=>void share()}>Share image</button>}
        <a className="pilot-link" href={"https://wa.me/?text="+encodeURIComponent(text+" "+url)} rel="noreferrer" target="_blank">WhatsApp text ↗</a>
      </div>
      {status&&<p role="status">{status}</p>}
    </dialog>
  </>
}
