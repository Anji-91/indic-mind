"use client";

import { useMemo, useState } from "react";
import { questions, type Question } from "@/data/indic-mind-starter";
import { findQuestion, retrieveQuestions } from "@/lib/council";

function CouncilPerspective({ question, index }: { question: Question; index: number }) {
  const perspective = question.perspectives[index];
  return <article className="council-perspective"><div className="council-perspective-head"><span>{perspective.tradition}</span><small>{perspective.thinker}</small></div><h3>{perspective.position}</h3><p className="council-label">Evidence-grounded summary</p><p>{perspective.evidence}</p><div className="council-source"><span>Source address</span>{perspective.source}</div><p className="council-limit"><strong>Interpretive limit:</strong> {perspective.limitation}</p></article>;
}

export default function CouncilPage() {
  const [input, setInput] = useState("");
  const [active, setActive] = useState<Question>(questions[0]);
  const [submitted, setSubmitted] = useState(false);
  const matches = useMemo(() => retrieveQuestions(input), [input]);
  const answer = submitted ? findQuestion(input) : active;

  return <main className="council-page"><nav className="nav shell"><a className="wordmark" href="/"><span>i</span> indic mind</a><div className="nav-links"><a href="/explore">Explore</a><a href="/council" aria-current="page">Council</a><a href="/library">Library</a><a href="/#method">Method</a></div><a className="quiet-button" href="/">Back to questions <span>↗</span></a></nav><section className="council-hero shell"><p className="eyebrow">Council of minds / browser composition</p><h1>Ask a question.<br /><em>Hear the frames.</em></h1><p>This is not a chatbot and no historical thinker is being ventriloquised. Indic Mind retrieves a matching reviewed-style record, then places its documented perspectives side by side.</p></section><section className="council-workspace shell"><div className="council-query"><label htmlFor="council-input">Your question</label><div className="council-input-row"><input id="council-input" value={input} onChange={(event) => { setInput(event.target.value); setSubmitted(false); }} onKeyDown={(event) => { if (event.key === "Enter") setSubmitted(true); }} placeholder="Try: What can I do with fear?" /><button className="primary-button" onClick={() => setSubmitted(true)}>Compare perspectives <span>↗</span></button></div><p className="council-disclosure"><span>Local retrieval</span> The page searches the approved browser bundle and composes the result deterministically. No question leaves this browser.</p>{input && !submitted && <div className="council-suggestions" aria-live="polite">{matches.length ? matches.map((question) => <button key={question.id} onClick={() => { setActive(question); setInput(question.question); setSubmitted(true); }}>{question.question}</button>) : <span>No matching question in this pack yet.</span>}</div>}</div>{answer ? <div className="council-answer"><div className="council-answer-heading"><div><p className="eyebrow">Retrieved question</p><h2>{answer.question}</h2><p>{answer.note}</p></div><span className="retrieval-badge">{answer.perspectives.length} perspectives</span></div><div className="council-grid">{answer.perspectives.map((_, index) => <CouncilPerspective key={`${answer.id}-${index}`} question={answer} index={index} />)}</div><div className="council-reflection"><p className="eyebrow">After the council</p><p>Which assumption does each perspective make? Which one would you test in your own life, and what evidence would change your mind?</p></div></div> : <div className="council-abstain"><p className="eyebrow">No reviewed match</p><h2>Stay with the question.<br /><em>Do not fill the silence.</em></h2><p>The current pack does not contain enough reviewed evidence to compose a council for that question. Try one of the starter questions or return to the library.</p></div>}</section></main>;
}
