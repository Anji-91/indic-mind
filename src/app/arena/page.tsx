"use client";

import "../extras.css";
import { useMemo, useState } from "react";
import { questions } from "@/data/indic-mind-starter";
import { arenaComparisons } from "@/data/arena-comparisons";

export default function ArenaPage() {
  const [questionId, setQuestionId] = useState(questions[0].id);
  const question = questions.find((item) => item.id === questionId) ?? questions[0];
  const comparison = arenaComparisons.find((item) => item.questionId === question.id) ?? arenaComparisons[0];
  const left = question.perspectives[comparison.leftIndex];
  const right = question.perspectives[comparison.rightIndex];
  const related = useMemo(() => question.tags.join(" · "), [question.tags]);
  return <main className="arena-page"><section className="arena-hero shell"><p className="eyebrow">Philosophical arena / comparative reading</p><h1>Let the differences<br /><em>stay visible.</em></h1><p>Choose a question to compare two documented frames. This is a structured reading, not a staged historical debate: no thinker is made to “speak” beyond the evidence record.</p></section><section className="arena-workspace shell"><div className="arena-selector"><label htmlFor="arena-question">Compare around</label><select id="arena-question" value={question.id} onChange={(event) => setQuestionId(event.target.value)}>{questions.map((item) => <option key={item.id} value={item.id}>{item.question}</option>)}</select><span>{related}</span></div><div className="arena-title"><p className="eyebrow">Comparative reading</p><h2>{question.question}</h2><p>{question.note}</p></div><div className="arena-columns"><article className="arena-side arena-left"><div className="arena-side-head"><span>A / {left.tradition}</span><small>{left.thinker}</small></div><h3>{left.position}</h3><p className="arena-label">Core assumption</p><p>{comparison.leftAssumption}</p><p className="arena-label">Evidence</p><p>{left.evidence}</p><div className="arena-source">{left.source}</div><p className="arena-limit"><strong>Limit:</strong> {left.limitation}</p></article><div className="arena-divider" aria-hidden="true"><span>↔</span><small>not a debate</small></div><article className="arena-side arena-right"><div className="arena-side-head"><span>B / {right.tradition}</span><small>{right.thinker}</small></div><h3>{right.position}</h3><p className="arena-label">Core assumption</p><p>{comparison.rightAssumption}</p><p className="arena-label">Evidence</p><p>{right.evidence}</p><div className="arena-source">{right.source}</div><p className="arena-limit"><strong>Limit:</strong> {right.limitation}</p></article></div><div className="arena-synthesis"><div><p className="eyebrow">Where they meet</p><h3>{comparison.agreement}</h3></div><div><p className="eyebrow">Where they part</p><h3>{comparison.disagreement}</h3></div><div><p className="eyebrow">Open question</p><h3>{comparison.sharedQuestion}</h3></div></div></section></main>;
}
