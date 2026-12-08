"use client";

import { useEffect, useState } from "react";
import { questions } from "@/data/indic-mind-starter";
import { passageCount } from "@/lib/readings";
import CouncilSession from "./session";
import decisions from "@/data/technology-decisions.json";

const examples = [
  "My manager took credit for my work. Should I speak up?",
  "I keep comparing myself to friends who earn more.",
  "My parents want me to choose a different career.",
];

export default function CouncilPage() {
  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  function begin(value: string) {
    if (!value.trim()) return;
    setInput(value);
    setQuestion(value.trim());
  }
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("q");
    const starter = questions.find(item => item.id === id);
    if (starter) begin(starter.question);
  }, []);
  return <main className="council-page">
    <nav className="nav shell"><a className="wordmark" href="/"><span>i</span> indic mind</a>
      <div className="nav-links"><a href="/life/">Life</a><a href="/council/" aria-current="page">Council</a><a href="/library/">Library</a></div>
      <a className="quiet-button" href="/reflect/">My notebook ↗</a></nav>
    <section className="case-hero shell"><p className="eyebrow">Council of minds</p><h1>What’s on<br /><em>your mind?</em></h1>
      <p>Bring a decision you’re facing. Compare a philosophical text with a practitioner’s experience, then choose one thing to try.</p></section>
    <div className="council-workspace shell"><form className="council-query" onSubmit={e => { e.preventDefault(); begin(input); }}>
      <label htmlFor="council-input">Your situation or question</label><div className="council-input-row">
        <input id="council-input" value={input} onChange={e => setInput(e.target.value)} maxLength={2000} autoComplete="off" placeholder="I’m torn between…" />
        <button className="primary-button" disabled={!input.trim()}>Find readings ↗</button></div></form>
      <p className="case-caption">Your words stay in this browser. Search {passageCount} translated passages and a small collection of editorial readings.</p>
      {!question && <div className="case-examples"><p className="eyebrow">Try a situation</p>{examples.map(example => <button key={example} onClick={() => begin(example)}>{example} <span>↗</span></button>)}</div>}
      {question && <CouncilSession key={question} question={question} />}
      {!question && <section className="case-examples"><h2>Technology decisions</h2>
        {decisions.map(item => <a href={"/decisions/" + item.slug + "/"} key={item.slug}>
          <span>{item.question}</span><small>{item.person} ↗</small>
        </a>)}
      </section>}
    </div>
  </main>;
}
