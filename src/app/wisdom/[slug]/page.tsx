import { thinkers, lessons, profile } from "@/data/wisdom";
import { Progress } from "../../progress";
import { Prompt } from "../../guide";
import { notFound } from "next/navigation";

export const generateStaticParams=()=>lessons.map(({slug})=>({slug}));
type Props={params:Promise<{slug:string}>};
async function find({params}:Props){
  const {slug}=await params;
  return lessons.find(p=>p.slug===slug)??notFound();
}
export async function generateMetadata(props:Props){
  const p=await find(props);
  return {title:p.title+" | Indic Mind",description:p.scene}
}
export default async function Wisdom(props:Props){
  const p=await find(props);
  return <main className="im"><article className="im-reader">
    <a href="/paths/">← All readings</a>
    <div className="im-label">{p.topic} · Two perspectives</div>
    <h1>{p.title}</h1><p>{p.scene}</p>
    <p><a href={"/dilemma/#"+p.slug}>Make your choice before reading →</a></p>
    <small>These are modern interpretations, not historical quotations.</small>
    {p.views.map(([id,text])=><section key={id}>
      <h2><a href={profile(id)}>{thinkers[id].name} →</a></h2>
      <p>{text}</p><small><a href={thinkers[id].source}>{id===2 && p.slug==="anger" ? "Internet Encyclopedia of Philosophy · Yoga Sutras II.30, non-harming" : id===2 && p.slug==="comparison" ? "Internet Encyclopedia of Philosophy · Yoga Sutra I.33, friendliness" : thinkers[id].reference} ↗</a></small>
    </section>)}
    <Prompt question={p.title} prompt={p.prompt} citations={p.views.map(([id])=>thinkers[id].name)}/>
    <Progress lessons={lessons.map(({slug,title,topic})=>({slug,title,topic}))} slug={p.slug} topic={p.topic}/>
  </article></main>
}
