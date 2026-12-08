"use client";

import { useMemo, useState } from "react";
import { questions } from "@/data/indic-mind-starter";
import { angles, searchReadings, type Reading } from "@/lib/readings";
import { saveReflection } from "@/lib/reflection";
import decisions from "@/data/technology-decisions.json";

function Passage({ reading, picked, onPick }: { reading: Reading; picked: boolean; onPick: () => void }) {
  return <article className="reading-card">
    <p className="eyebrow">{reading.kind}</p>
    <h3>{reading.citation}</h3>
    <p className="reading-text">{reading.text}</p>
    <footer><span>{reading.credit}</span>
      <a href={reading.url} target="_blank" rel="noreferrer">Read the source ↗</a>
      <button type="button" aria-pressed={picked} onClick={onPick}>{picked ? "✓ In your note" : "+ Add to your note"}</button>
    </footer>
  </article>;
}

export default function CouncilSession({ question, publishedAngle }: { question: string; publishedAngle?: string }) {
  const [angle, setAngle] = useState(publishedAngle ?? "");
  const [visible, setVisible] = useState(2);
  const [picked, setPicked] = useState<string[]>([]);
  const [step, setStep] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const answer = useMemo(() => searchReadings(question, angle), [question, angle]);
  const starter = questions.find(item => item.question.toLowerCase() === question.toLowerCase());
  const relatedCases = answer.angles.flatMap(angle => decisions.filter(item => item.label === angle.label));

  const otherAngles = answer.angles.filter(angle => !relatedCases.some(item => item.label === angle.label));

  async function save() {
    if (!step.trim() || status === "saving" || status === "saved") return;
    setStatus("saving");
    try {
      await saveReflection(step, { question, citations: picked });
      setStatus("saved");
    } catch { setStatus("error"); }
  }
  function toggle(citation: string) {
    setPicked(current => current.includes(citation) ? current.filter(item => item !== citation) : [...current, citation]);
    setStatus("idle");
  }
  return <section className="case-results" aria-label="Your council">
    {!publishedAngle && <><p className="eyebrow">Your question</p><h2>{question}</h2></>}
    {starter && <details className="starter-frames" open><summary>Three perspectives from the question ledger</summary>
      <div className="council-grid">{starter.perspectives.map(p => <article className="council-perspective" key={p.tradition}>
        <p className="eyebrow">{p.tradition}</p><h3>{p.position}</h3><p>{p.evidence}</p><p>{p.source}</p><small>{p.limitation}</small>
      </article>)}</div></details>}
    <label className="case-angle">Explore an angle
      <select value={angle} onChange={e => { setAngle(e.target.value); setVisible(2); }}>
        <option value="">Use my wording</option>
        {angles.map(item => <option key={item.label}>{item.label}</option>)}
      </select>
    </label>
    {relatedCases.map(item => <aside className="case-application" key={item.slug}>
      <p className="eyebrow">Applying {item.person}’s example</p>
      <p>{item.guide}</p>
      {item.label !== publishedAngle && <a className="text-link" href={"/decisions/" + item.slug + "/"}>View the public example ↗</a>}
    </aside>)}
    {answer.results.length ? <>
      <p className="case-caption">{answer.angles.length ? "Suggested angles · " + answer.angles.map(item => item.label).join(" / ") : "Passages matching your words or source address"}</p>
      <div className="reading-grid">{answer.results.slice(0, visible).map(reading =>
        <Passage key={reading.citation} reading={reading} picked={picked.includes(reading.citation)} onPick={() => toggle(reading.citation)} />
      )}</div>
      {otherAngles.length > 0 && <details className="starter-frames"><summary>Why these readings?</summary>
        {otherAngles.map(item => <p key={item.label}><strong>{item.label}.</strong> {item.guide}</p>)}
      </details>}
      {visible < answer.results.length && <button className="secondary-button more-readings" onClick={() => setVisible(visible + 4)}>Show more readings ({answer.results.length - visible})</button>}
    </> : <p className="case-empty">We couldn’t find a passage for those words. Choose an angle above to explore the question, or write down what you want to try below.</p>}
    <div className="decision-sheet">
      <div><p className="eyebrow">Private decision note</p><h3>What will you try?</h3>
        {answer.angles.length ? answer.angles.map(item => <p key={item.label}>{item.prompt}</p>) :
          <p>What are your options? Name one small step that would help you learn which fits.</p>}
      </div>
      <div>
        <label htmlFor="case-step">One next step and what you hope to learn</label>
        <textarea id="case-step" value={step} onChange={e => { setStep(e.target.value); setStatus("idle"); }} disabled={status === "saving"} rows={4} />
        {picked.length > 0 && <div className="case-picks">{picked.map(citation => <button key={citation} onClick={() => toggle(citation)} aria-label={"Remove " + citation}>{citation} ×</button>)}</div>}
        <button className="primary-button" onClick={save} disabled={!step.trim() || status === "saving" || status === "saved"}>{status === "saved" ? "Saved in this browser" : "Save note in this browser"}</button>
        <p className="case-caption" role="status">{status === "error" ? "Storage is unavailable. Your draft is still here to copy." : status === "saved" ? "Open your notebook to record what happened." : "Saving keeps your question, selected readings and next step on this device."}</p>
        <a className="text-link" href="/reflect/">Open my notebook ↗</a>
      </div>
    </div>
  </section>;
}
