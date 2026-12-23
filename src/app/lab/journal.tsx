"use client";

import { useState } from "react";
import { saveReflection } from "@/lib/reflection";
import { Icon } from "../guide";

export function SaveNote({question,text,source}:{question:string;text:string;source:string}) {
  const [status,setStatus] = useState<"idle"|"saving"|"error"|"saved">("idle");
  const [saved,setSaved] = useState("");
  const content = JSON.stringify([question,text]);
  const done = saved === content;
  async function save() {
    setStatus("saving");
    try {
      await saveReflection(text,{question,citations:["Decision lab",source]});
      setSaved(content);
      setStatus("saved");
    } catch {setStatus("error")}
  }
  return <>
    <small>Only saved on this browser when you choose to save. Clearing site data removes notes. You can record the outcome later in your notebook.</small>
    <div className="im-actions">
      <button className="im-btn" onClick={save} disabled={!question.trim()||!text.trim()||status==="saving"||done}>
        <Icon name="book"/>{status==="saving"?"Saving…":done?"Saved":saved?"Save as new entry":"Save to notebook"}
      </button>
      {saved && <a className="lab-link" href="/reflect/">Open notebook →</a>}
    </div>
    <div role="status">{status==="error"?"Storage unavailable. Copy your notes before leaving.":done?"Saved in this browser.":""}</div>
  </>;
}

const questions = [
  ["What decision are you facing?", "Should I change teams this month?"],
  ["What matters most, and who else is affected?", "I want to learn a new skill and keep my evenings free."],
  ["Which options could you try?", "Stay, move, or help on one project first."],
  ["What evidence would change your mind?", "I’d reconsider if the team works late most weeks."],
  ["What’s your next small step, and when will you review it?", "Talk to two teammates on Tuesday. Revisit on Friday."]
];

export function PersonalDecision() {
  const [values,setValues] = useState(questions.map(()=>""));
  const text = values.map((value,i)=>i && value.trim()?questions[i][0]+"\n"+value.trim():"").filter(Boolean).join("\n\n");
  return <section id="my-decision" className="lab-note">
    <div className="im-label">Private worksheet</div>
    <h2>Work through your own decision</h2>
    <p>Start with a question and one detail. Leave out names or anything sensitive on a shared device.</p>
    {questions.map(([label,example],i)=><label key={label}>{label}
      <textarea rows={i===0?1:2} value={values[i]} placeholder={example} onChange={e=>setValues(values.map((v,n)=>n===i?e.target.value:v))}/>
    </label>)}
    <SaveNote question={values[0].trim()} source="My decision" text={text}/>
  </section>;
}
