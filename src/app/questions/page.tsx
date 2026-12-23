"use client";

import "../extras.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@/data/indic-mind-starter";
import { retrieveQuestions } from "@/lib/council";

function QuestionCard({ item, onSelect }: { item: Question; onSelect: (item: Question) => void }) {
  return <button className="question-card" onClick={() => onSelect(item)}><span className="card-kicker">{item.tags.join("  ·  ")}</span><span className="card-question">{item.question}</span><span className="card-note">{item.note}</span><span className="card-arrow" aria-hidden="true">↗</span></button>;
}

export default function Questions() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Question | null>(null);
  const questionDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (selected && !questionDialog.current?.open) questionDialog.current?.showModal(); }, [selected]);
  const filtered = useMemo(() => retrieveQuestions(query), [query]);

  return <main>


    <section className="explore-section shell" id="explore">
      <p className="eyebrow">Question ledger</p>
      <h1>Compare arguments</h1>
      <p>Open a question to examine each position, its evidence and its limits.</p>
      <div className="search-row"><label htmlFor="question-search">Filter questions</label>
        <input id="question-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try fear or identity" />
      </div>
      <div className="question-grid">{filtered.map(item => <QuestionCard item={item} key={item.id} onSelect={setSelected} />)}</div>
      {!filtered.length && <p>No matching questions.</p>}
      <div className="im-actions ledger-links">
        <a className="im-btn" href="/council/">Ask your own question →</a>
        <a href="/reflect/">Write a reflection →</a>
      </div>
    </section>
    <section className="method-section" id="method"><div className="shell method-grid"><div><p className="eyebrow">A different kind of intelligence</p><h2>Useful before<br /><em>it is clever.</em></h2></div><div className="method-copy"><p>Every perspective in this first pack is tied to a source record, separated from interpretation and labelled with its uncertainty. The site is designed to work without an AI key, an account or a server storing your questions.</p><div className="method-list"><div><span>01</span><p><strong>Read the evidence</strong><br />Trace an idea to the work and edition behind it.</p></div><div><span>02</span><p><strong>Compare the frame</strong><br />See where traditions agree, disagree or ask a different question.</p></div><div><span>03</span><p><strong>Return to yourself</strong><br />Use reflection as an invitation, never as a diagnosis.</p></div></div></div></div></section>
    {selected && <dialog ref={questionDialog} className="question-dialog" onClose={() => setSelected(null)}><aside className="question-drawer"><button className="close-button" onClick={() => questionDialog.current?.close()} aria-label="Close">×</button><p className="eyebrow">Question ledger / {selected.tags[0]}</p><h2>{selected.question}</h2><p className="drawer-note">{selected.note}</p><div className="perspective-stack">{selected.perspectives.map((perspective) => <article className="perspective" key={perspective.tradition}><div className="perspective-top"><span>{perspective.tradition}</span><small>{perspective.thinker}</small></div><h3>{perspective.position}</h3><p>{perspective.evidence}</p><div className="evidence"><span>Evidence</span>{perspective.source}</div><p className="limitation"><strong>Limit:</strong> {perspective.limitation}</p></article>)}</div></aside></dialog>}
  </main>;
}
