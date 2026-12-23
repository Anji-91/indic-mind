import { stories } from "@/data/lab";
import { paths } from "@/data/curriculum";
import { Icon } from "../guide";

export function StoryCards() {
  return <div className="course-grid">{stories.map(s=>
    <a key={s.slug} href={"/lab/"+s.slug+"/"}>
      <img src={"/art-v1/"+s.path+".webp"} alt="" width="800" height="320" loading="lazy" decoding="async"/>
      <div>
        <div className="im-label">{paths.find(p=>p.id===s.path)!.title}</div>
        <h3>{s.title}</h3>
        <p>{s.teaser}</p>
        <span>Try this decision <Icon name="arrow"/></span>
      </div>
    </a>
  )}</div>;
}
