import { Prompt } from "../guide";

export const metadata={title:"Difficult conversations · Free workbook | Indic Mind"};
const days=[
  ["Choose the outcome","You might want recognition, a corrected record or a different process next time. Rank these before opening the conversation. A short correction in the client recap could matter more than an apology in private.","What would be enough to put this right? Name one outcome you can check."],
  ["Choose the setting","A meeting gives everyone the same correction. A private conversation gives Arun room to explain. If the recap goes out at noon, waiting until next week has a cost. Consider whether a manager or trusted colleague should join you.","When and where will you speak? Write an opening invitation with a time and purpose."],
  ["Make a specific request","Try “Could you add my name beside the charts in the recap before noon?” Check that the person you ask controls the action. If someone else writes the recap, ask for an introduction or a joint message.","Write the action, the person responsible and the time. Leave space for a counterproposal."],
  ["Rehearse a defensive response","Imagine Arun says, “I never said I made those charts.” Try “I hear that. The team still left with that impression. Could we clear it up in the recap?” Practise saying it aloud, then pause for a reply.","What objection do you expect? Acknowledge it without losing your request."],
  ["Set a boundary","If this happens again, decide what you will do yourself. For example, send a short note listing contributors with every analysis and ask to present your section. If raising the issue feels unsafe, consider seeking confidential guidance first.","What would count as a repeat? What is one action within your control?"],
  ["Review what changed","Return to your first note. Did the record change? Did your working relationship change? Check your explanation against what Arun actually said. If you haven’t spoken yet, identify the obstacle and rehearse a smaller first step.","What surprised you? Write the next action and a date to review it."],
];

export default function Workbook(){
  return <main className="im"><article className="im-reader">
    <div className="im-label">Free · Seven-day workbook</div>
    <h1>Difficult conversations</h1>
    <p>Turn a conversation you keep putting off into a request you can actually make.</p>
    <p>Try one exercise a day. Keep your drafts in your private notebook and return to them after the conversation.</p>
    <h2>Day one · Who gets the credit?</h2>
    <p>You spent two evenings analysing customer feedback. During the team meeting, Arun presented your charts without mentioning your contribution. Your manager thanked him for the analysis.</p>
    <p>You start a message. “You deliberately stole my work.” You know what happened in the room. How much do you know about Arun’s intentions?</p>
    <h2>Try the test of truthful speech</h2>
    <p>In the Abhaya dialogue, the Buddha weighs whether speech is true and beneficial, and when to speak, even if the listener may find it unpleasant. A useful correction can still be uncomfortable.</p>
    <small><a href="https://www.dhammatalks.org/suttas/MN/MN58.html">Read the source · Majjhima Nikāya 58 ↗</a></small>
    <h2>Draft your opening</h2>
    <p>Write one event a witness could confirm. Add the consequence and a request the other person can act on. Leave out any guess about why they did it.</p>
    <details><summary>See a worked example</summary>
      <p>“In today’s meeting, the charts I made appeared without my name. I’m concerned our manager missed my contribution. Could you credit me for the analysis in the recap before it goes out?”</p>
      <p>If Arun says there was no space on the slide, which part of your request still stands?</p>
    </details>
    <Prompt question="Difficult conversations · Day one" prompt="How would you ask for credit in your own words?" citations={["Majjhima Nikāya 58"]}/>
    {days.map(([title,body,prompt],i)=><details key={title}>
      <summary>Day {i+2} · {title}</summary>
      <p>{body}</p>
      <Prompt question={"Difficult conversations · Day "+(i+2)+" · "+title} prompt={prompt} citations={[]}/>
    </details>)}
    <a className="im-next" href="/wisdom/anger/">Free reading · Should I reply while I’m angry? →</a>
  </article></main>
}
