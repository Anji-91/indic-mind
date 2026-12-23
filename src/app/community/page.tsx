import { Community } from "./community";
import { lessons } from "@/data/wisdom";
import { turns } from "@/lib/dilemma";
import "./community.css";

export const metadata = {
  title:"Community · Indic Mind",
  description:"Join the daily decision, compare reasoning and test a weekly forecast with other learners.",
};

// Show only public prompts in the cached HTML. Resolve the date before hydration
// just like /dilemma/. The API remains authoritative when the room opens.
function Opening(){
  const list=Object.keys(turns).map(slug=>{
    const {title,scene,topic}=lessons.find(t=>t.slug===slug)!;
    return [topic,title,scene];
  });
  const script=`(()=>{
    const prompts=${JSON.stringify(list).replaceAll("<","\\u003c")};
    const day=Math.floor((Date.now()+19800000-Date.UTC(2026,11,17))/86400000);
    const i=((day*37+7)%prompts.length+prompts.length)%prompts.length;
    const [topic,title,scene]=prompts[i];
    document.getElementById("room-topic").textContent="Today · "+topic;
    document.getElementById("room-title").textContent=title;
    document.getElementById("room-scene").textContent=scene;
  })()`;
  return <div className="circle-columns">
    <section className="decision-card">
      <div className="circle-meta">
        <span id="room-topic" className="im-label" suppressHydrationWarning>Today’s decision</span>
        <small>Closes at midnight IST</small>
      </div>
      <h2 id="room-title" suppressHydrationWarning>What would you do?</h2>
      <p id="room-scene" className="circle-scene" suppressHydrationWarning>Consider your first instinct before looking at the alternatives.</p>
      <script dangerouslySetInnerHTML={{__html:script}}/>
      <small role="status">Loading choices and discussion…</small>
      <noscript>Enable JavaScript to participate or <a href="/learn/">read the lessons</a>.</noscript>
    </section>
    <aside className="circle-aside"><div className="im-label">Before you choose</div>
      <h2>What would change your mind?</h2>
      <p>Pick one assumption behind your first instinct. Imagine what you would do if it turned out to be wrong.</p>
    </aside>
  </div>;
}

export default function CommunityPage(){
  return <main className="im circle">
    <section className="circle-hero">
      <picture>
        <source media="(max-width:700px)" srcSet="/art-v1/circle.webp"/>
        <img alt="" fetchPriority="high" src="/art-v1/community.webp"/>
      </picture>
      <div className="im-wrap">
        <div className="im-label"><span/>Indic Mind community</div>
        <h1>Think <em>together.</em></h1>
        <p>Make your own call. Compare the reasons behind it. See what changes your mind.</p>
      </div>
    </section>
    <Community opening={<Opening/>}/>
  </main>;
}
