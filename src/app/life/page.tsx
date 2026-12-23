"use client";

import "../extras.css";
import { useState } from "react";
import { questions } from "@/data/indic-mind-starter";
import { lifeConcerns } from "@/data/life-explorer";

export default function LifePage() {
  const [activeId, setActiveId] = useState(lifeConcerns[0].id);
  const active = lifeConcerns.find((concern) => concern.id === activeId) ?? lifeConcerns[0];
  const question = questions.find((item) => item.id === active.questionId) ?? questions[0];
  return <main className="life-page"><section className="life-hero shell"><p className="eyebrow">Life explorer / enter through the concern</p><h1>Start with what<br /><em>feels close.</em></h1><p>Philosophy is not a universal solution. It can still give a difficult moment more than one vocabulary—and help you notice the assumptions underneath it.</p></section><section className="life-workspace shell"><div className="life-concern-grid" role="list" aria-label="Human concerns">{lifeConcerns.map((concern) => <button key={concern.id} className={`life-concern ${active.id === concern.id ? "is-active" : ""}`} onClick={() => setActiveId(concern.id)} aria-pressed={active.id === concern.id}><span>{concern.label}</span><small>{concern.id === "justice" ? "limited coverage" : "explore perspectives"}</small></button>)}</div><div className="life-reading"><div className="life-reading-intro"><p className="eyebrow">{active.label}</p><h2>{active.framing}</h2><p className="life-prompt"><span>Reflection prompt</span>{active.prompt}</p></div><div className="life-evidence"><div className="life-evidence-head"><div><p className="eyebrow">Evidence map</p><h3>{question.question}</h3></div><a href={`/council?q=${question.id}`}>Open council <span>↗</span></a></div><div className="life-perspectives">{question.perspectives.map((perspective) => <article key={perspective.tradition}><div className="life-perspective-label">{perspective.tradition}<small>{perspective.thinker}</small></div><p>{perspective.position}</p><span>{perspective.source}</span></article>)}</div></div></div></section><section className="life-note shell"><p className="eyebrow">A gentle boundary</p><p>Philosophical reflection can widen a question. It should not replace medical, legal or financial expertise, and it should never be used to justify harm toward yourself or anyone else.</p></section></main>;
}
