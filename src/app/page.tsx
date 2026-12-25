import {thinkers,lessons,profile} from "@/data/wisdom";
import {Valley,Portrait} from "./art";
import {Icon} from "./guide";
import "./home.css";
import {turns} from "@/lib/dilemma";
import {DailyInvite} from "./dilemma/invite";

export default function Home(){
  return <main className="im">
    <DailyInvite titles={Object.fromEntries(Object.keys(turns).map(slug=>[slug,lessons.find(p=>p.slug===slug)!.title]))}>
      <Valley/>
    </DailyInvite>
    <section className="im-wrap courses" id="lab">
      <div className="im-heading"><h2>What would you say?</h2><a href="/lab/#my-decision">Work through my own decision <Icon name="arrow"/></a></div>
      <div className="course-grid">{[
        ["credit","humans","At work","They gave someone else credit","Your manager just thanked a colleague for your analysis. The client is still on the call."],
        ["dream","decisions","First job","One offer, two deadlines","You have a job offer in hand. It expires before your preferred apprenticeship announces its shortlist."],
        ["parents","community","At home","Your family told everyone","Your relatives are congratulating you on a career decision you haven’t made yet."]
      ].map(([slug,art,label,title,scene])=><a key={slug} href={"/dilemma/#"+slug}>
        <img src={"/art-v1/"+art+".webp"} alt="" loading="lazy" width="800" height="320"/>
        <div><div className="im-label">{label}</div><h3>{title}</h3><p>{scene}</p>
          <span>Practise a reply <Icon name="arrow"/></span>
        </div>
      </a>)}</div>
    </section>
    <section className="im-wrap team-invite">
      <div><div className="im-label">For trainers &amp; campus clubs</div>
        <h2>Ten minutes. One room.<br/><em>Two sides of a decision.</em></h2>
        <p>Pick a case, share a private link and compare how the room voted after a new fact. Get a printable guide and a second case for 48 hours later.</p>
        <a className="im-btn" href="/groups/">Browse trainer challenges <Icon name="arrow"/></a>
      </div>
      <div aria-label="Sample challenge">
        <div className="im-label">Sample session · Speaking up</div>
        <h3>Who did the work?</h3>
        <p>Would you correct your manager in front of a client?</p>
        <hr/>
        <h3>What if the report is wrong?</h3>
        <p>This time the mistake works in your favour.</p>
        <a href="/groups/?pack=voice">Preview both rounds <Icon name="arrow"/></a>
      </div>
    </section>
    <section className="im-wrap discover" id="learning" aria-label="More ways to practise">
      {[
        ["lab","Decision lab","Explore a story or bring your own decision.","M6 12h34v21H24l-9 8v-8H6zM14 20h18M14 26h10"],
        ["challenge","How well do you know me?","Predict a friend’s choices in five dilemmas.","M18 31c-1-10 13-10 13-20a9 9 0 0 0-18 0M18 38v1M28 33h14m-7-7 7 7-7 7"],
        ["profile","My patterns","See when you change your mind.","M5 9v29h34M11 29l9-11 8 6L40 8M31 8h9v9"],
        ["learn","Learning paths","Explore decision science and human behaviour.","M12 6h26v32H12a5 5 0 0 1 0-10h26M7 33V11a5 5 0 0 1 5-5m4 9h13m-13 5h9"]
      ].map(([path,title,copy,d])=><a key={path} href={"/"+path+"/"}>
        <svg width="42" height="42" viewBox="0 0 46 46" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>
        <div><h2>{title} <Icon name="arrow"/></h2><p>{copy}</p></div>
      </a>)}
    </section>
    <section id="philosophers" className="im-wrap im-gallery">
      <div className="im-heading"><h2>Meet the philosophers</h2><a href="/philosophers/">All {thinkers.length} philosophers <Icon name="arrow"/></a></div>
      <div className="im-grid">{thinkers.slice(0,4).map((p,i)=><a href={profile(i)} key={p.slug}>
        <Portrait index={i}/>
        <div><h3>{p.name}</h3><span>{p.school}</span><Icon name="arrow"/></div>
      </a>)}</div>
    </section>
    <section id="readings" className="im-wrap offer">
      <div><div className="im-label">Free · Seven-day workbook</div>
        <h2>Difficult conversations</h2>
        <p>Practise what to say when someone takes credit for your work. Rehearse a request, set a boundary and follow up.</p>
      </div>
      <div>
        <a className="im-btn" href="/workbook/">Open workbook <Icon name="arrow"/></a>
      </div>
    </section>
  </main>
}
