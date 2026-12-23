"use client";

import { useState } from "react";
import { Icon, Prompt } from "../guide";

const rounds = [
  {
    situation: "You have until Friday to upgrade a festival hall. High demand would earn an extra ₹12,000. Low demand would cost ₹6,000. The waitlist has crossed 100 names.",
    evidence: "Of 100 comparable festivals, 30 had high demand. Of those 30, 24 crossed 100 names. Another 16 crossed that mark but had low demand.",
    question: "Using only those records, what chance of high demand would you assign now?",
    choices: ["30%", "60%", "80%"],
    feedback: [
      "30% is the starting rate across all festivals. You have since learned that the waitlist crossed 100.",
      "You focused on the 40 festivals that crossed the same threshold.",
      "80% tells you how often a high-demand festival had a long waitlist. You need the reverse probability.",
    ],
    lesson: "Of 40 festivals with long waitlists, 24 had high demand. At 60%, the upgrade is worth ₹4,800 on average, assuming this year’s list means the same thing.",
  },
  {
    situation: "The chair calls the waitlist proof of demand. Everyone agrees. You notice the volunteer who collected the names has stopped speaking.",
    evidence: "You have ten minutes before the committee votes. Most members have seen the headline count. Only two people know how it was collected.",
    question: "How will you use those ten minutes?",
    choices: ["Have the chair explain the estimate again.", "Take an anonymous vote on the bigger hall.", "Ask the collectors separately how a name got onto the list."],
    feedback: [
      "Repeating the estimate gives the shared information even more attention.",
      "A private vote can reduce pressure, yet the team still lacks the facts behind the count.",
      "Independent accounts give each collector room to describe a problem before hearing the other’s explanation.",
    ],
    lesson: "In a follow-up conversation you learn that volunteers earned a prize per signup this year. Repeat entries counted. After removing duplicates, only 68 names remain. The historical lists counted unique people. The 60% estimate has lost its basis.",
  },
  {
    situation: "The venue offers a free 24-hour hold. Your team can verify reservations before Friday. The club can absorb a loss, but the treasurer wants a defensible estimate.",
    evidence: "The original records show six high-demand festivals among 60 with shorter lists. Even this 10% rate may transfer poorly because the prize changed who signed up.",
    question: "Which next step would give you the best evidence?",
    choices: ["Use the hold, verify paid demand and compare it with past sales at the same deadline.", "Book now, relying on the original 60%.", "Keep the prize and ask volunteers for another 32 names."],
    feedback: [
      "The hold preserves both options and gives you time to collect a signal tied to attendance.",
      "The 60% estimate used a threshold the cleaned list does not meet.",
      "More rewarded signups may increase the count without increasing attendance.",
    ],
    lesson: "Agree in advance on how to count valid sales, including refunds. Compare like with like. A risk-neutral organiser favors the upgrade above one-third probability. If the evidence remains weak, make the downside explicit before deciding.",
  },
];

export function Practice() {
  const [step,setStep] = useState(0);
  const [choice,setChoice] = useState<number>();
  const round = rounds[step];
  const last = step === rounds.length-1;
  function changeStep(index:number) {
    setChoice(undefined);
    setStep(index);
    document.getElementById("practice-title")?.focus();
  }
  return <section id="practice" className="course-case" aria-labelledby="practice-title">
    <div>
      <div className="im-label">Final practice · {step+1} of {rounds.length}</div>
      <h2 id="practice-title" tabIndex={-1}>Can you trust the waitlist?</h2>
      <p>{round.situation}</p>
      <p>{round.evidence}</p>
    </div>
    <div className="knowledge-check" key={step}>
      <h3>{round.question}</h3>
      {round.choices.map((option,i)=>
        <button key={option} aria-pressed={choice===i} disabled={choice!==undefined}
          onClick={()=>setChoice(i)}>
          <span>{String.fromCharCode(65+i)}</span>{option}
        </button>)}
      <div role="status">{choice!==undefined && <>
        <p><strong>{round.feedback[choice]}</strong></p>
        <p>{round.lesson}</p>
      </>}</div>
      {choice!==undefined && !last &&
        <a href="#practice" className="im-btn" onClick={()=>changeStep(step+1)}>Continue <Icon name="arrow"/></a>}
      {choice!==undefined && last && <>
        <Prompt question="Can you trust the waitlist?" citations={["Final practice"]}
          prompt="What would you tell the treasurer? Include a decision threshold and one change to next year’s signup rules."/>
        <a className="pilot-link" href="#practice" onClick={()=>changeStep(0)}>Try the case again</a>
      </>}
    </div>
  </section>;
}
