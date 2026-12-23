import { notFound } from "next/navigation";
import { stories } from "@/data/lab";
import { paths, syllabus, topics } from "@/data/curriculum";
import { Prompt } from "../../guide";
import { Finish, KnowledgeCheck } from "../course";
import { Experiment } from "../experiment";
import "../learn.css";

type Props = {params:Promise<{slug:string}>};
export const generateStaticParams = () => syllabus.map(({slug})=>({slug}));

async function getLesson({params}:Props) {
  const {slug} = await params;
  return topics.find(t=>t.slug===slug) ?? notFound();
}

export async function generateMetadata(props:Props) {
  const t = await getLesson(props);
  return {title:t.title+" | Indic Mind",description:t.intro};
}

export default async function Lesson(props:Props) {
  const t = await getLesson(props);
  const path = paths.find(p=>p.id===t.path)!;
  const siblings = syllabus.filter(s=>s.topic===t.path);
  const related = syllabus.find(s=>s.slug===t.related)!;
  const story = stories.find(s=>s.lessons.includes(t.slug)) ?? stories.find(s=>s.path===t.path)!;
  return <main className="im im-wrap course-lesson">
    <aside>
      <a href={"/learn/#"+path.id}>← All learning paths</a>
      <img src={"/art-v1/"+path.id+".webp"} alt="" width="800" height="320"/>
      <h2>{path.title}</h2>
      <nav aria-label="Lessons in this path">{siblings.map((s,i)=>
        <a href={"/learn/"+s.slug+"/"} key={s.slug} aria-current={s.slug===t.slug?"page":undefined}>
          <span>{i+1}</span>{s.title}
        </a>)}</nav>
    </aside>
    <article>
      <div className="im-label">Lesson {siblings.findIndex(s=>s.slug===t.slug)+1} of {siblings.length} · {path.title}</div>
      <h1>{t.title}</h1>
      <p className="opening">{t.question}</p>
      <p>{t.intro}</p>
      {t.concepts.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      <section className="worked">
        <div className="im-label">Worked example</div>
        <h2>{t.example[0]}</h2><p>{t.example[1]}</p><p>{t.example[2]}</p>
        <Experiment slug={t.slug}/>
      </section>
      <p><strong>Watch for this.</strong> {t.caution}</p>
      <KnowledgeCheck check={t.check}/>
      <a className="im-next" href={"/lab/"+story.slug+"/"}>Decision lab · {story.title} <span>→</span></a>
      <Prompt question={t.prompt} prompt={t.prompt} citations={[t.title,path.title]}/>
      <section className="course-reading">
        <h2>Further reading</h2>
        {t.reading.map(([label,link])=><a key={link} href={link}>{label} ↗</a>)}
        <a href={"/learn/"+related.slug+"/"}>Related lesson · {related.title} →</a>
      </section>
      <Finish items={syllabus} slug={t.slug}/>
    </article>
  </main>;
}
