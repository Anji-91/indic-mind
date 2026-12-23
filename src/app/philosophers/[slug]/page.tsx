import { thinkers, lessons, lesson } from "@/data/wisdom";
import { Portrait } from "../../art";
import { notFound } from "next/navigation";

export const generateStaticParams=()=>thinkers.map(({slug})=>({slug}));
type Props={params:Promise<{slug:string}>};
async function find({params}:Props){
  const {slug}=await params;
  return thinkers.find(p=>p.slug===slug)??notFound();
}
export async function generateMetadata(props:Props){
  const p=await find(props);
  return {title:p.name+" on "+p.school+" | Indic Mind",description:p.idea+" "+p.reading}
}
export default async function Philosopher(props:Props){
  const p=await find(props);
  const i=thinkers.indexOf(p);
  return <main className="im"><article className="im-reader">
    <a href="/philosophers/">← All philosophers</a>
    {i<4 && <Portrait index={i} name={p.name}/>}
    <div className="im-label">{p.school}</div><h1>{p.name}</h1>
    <h2>{p.idea}</h2><p>{p.reading}</p><p>{p.argument}</p>
    <h2>A question to keep open</h2><p>{p.tension}</p>
    <small>Editorial introduction{i<4 && " · Illustrative portrait"}<br/><a href={p.source}>{p.reference} ↗</a></small>
    <h2>Compare perspectives</h2>
    {lessons.map((item,j)=>item.views.some(([id])=>id===i)&&<a className="im-next" href={lesson(j)} key={j}>{item.title} →</a>)}
  </article></main>
}
