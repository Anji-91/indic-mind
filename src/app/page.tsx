import { thinkers, lessons, profile, lesson } from "@/data/wisdom";
import { Valley, Portrait } from "./art";
import { Icon } from "./guide";
import { paths, syllabus } from "@/data/curriculum";
import { Start } from "./learn/course";
import { StoryCards } from "./lab/cards";
import "./home.css";

import {turns} from "@/lib/dilemma";
import { DailyInvite } from "./dilemma/invite";

export default function Home(){
  return <main className="im">
    <section className="im-hero school"><Valley/><div className="im-wrap">
      <div className="im-label"><span/>Daily dilemma · Free · 2 min</div>
      <h1>Discover how<br/><em>you think.</em></h1>
      <DailyInvite titles={Object.fromEntries(Object.keys(turns).map(slug=>[slug,lessons.find(p=>p.slug===slug)!.title]))}/>
    </div></section>
    <section className="im-wrap discover" aria-label="More ways to play">
      {[
        ["groups","Private groups","Choose two dilemmas for your circle.","M6 12h34v21H24l-9 8v-8H6zM14 20h18M14 26h10"],
        ["challenge","How well do you know me?","Predict a friend’s choices in five dilemmas.","M18 31c-1-10 13-10 13-20a9 9 0 0 0-18 0M18 38v1M28 33h14m-7-7 7 7-7 7"],
        ["profile","My patterns","See when you change your mind.","M5 9v29h34M11 29l9-11 8 6L40 8M31 8h9v9"],
        ["stories","What happened next?","Follow real decisions for 30 or 90 days.","M12 6h26v32H12a5 5 0 0 1 0-10h26M7 33V11a5 5 0 0 1 5-5m4 9h13m-13 5h9"]
      ].map(([path,title,copy,d])=><a key={path} href={"/"+path+"/"}>
        <svg width="42" height="42" viewBox="0 0 46 46" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>
        <div><h2>{title} <Icon name="arrow"/></h2><p>{copy}</p></div>
      </a>)}
    </section>
    <section className="im-wrap courses" id="lab">
      <div className="im-heading"><h2>What would you do?</h2><a href="/lab/#my-decision">Work through my own decision <Icon name="arrow"/></a></div>
      <StoryCards/>
    </section>
    <section className="im-wrap courses" id="learning">
      <div className="im-heading"><h2>Explore learning paths</h2><a href="/learn/">View all {syllabus.length} lessons <Icon name="arrow"/></a></div>
      <div className="learning-list">{paths.map((path,i)=>
        <a key={path.id} href={"/learn/#"+path.id}>
          <span>0{i+1}</span><h3>{path.title}</h3><p>{path.description}</p><Icon name="arrow"/>
        </a>
      )}</div>
      <Start items={syllabus}/>
    </section>
    <section id="philosophers" className="im-wrap im-gallery">
      <div className="im-heading"><h2>Meet the philosophers</h2><a href="/philosophers/">All {thinkers.length} philosophers <Icon name="arrow"/></a></div>
      <div className="im-grid">{thinkers.slice(0,4).map((p,i)=><a href={profile(i)} key={p.slug}>
        <Portrait index={i}/>
        <div><h3>{p.name}</h3><span>{p.school}</span><Icon name="arrow"/></div>
      </a>)}</div>
    </section>
    <section id="readings" className="im-wrap im-week">
      <div><div className="im-label">Read anytime</div><h2>One question,<br/>two perspectives.</h2><p>Explore 100 everyday dilemmas. Choose a path through work, relationships, identity, attention or fairness.</p>
      <div className="im-actions"><a className="im-btn" href="/paths/">Find my path <Icon name="arrow"/></a><a href="/daily/">Today’s wisdom →</a></div></div>
      <div>{lessons.slice(0,7).map((p,i)=><a key={p.slug} href={lesson(i)}>{p.title}<Icon name="arrow"/></a>)}</div>
    </section>
    <section className="im-wrap offer">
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
