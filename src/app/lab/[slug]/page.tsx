import { notFound } from "next/navigation";
import { stories } from "@/data/lab";
import { syllabus } from "@/data/curriculum";
import { lessons, thinkers } from "@/data/wisdom";
import { Simulator } from "../simulator";
import "../../learn/learn.css";
import "../lab.css";

type Props = {params: Promise<{slug: string}>};
export const generateStaticParams = () => stories.map(({slug})=>({slug}));

async function getStory({params}: Props) {
  const {slug} = await params;
  return stories.find(s=>s.slug===slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const s = await getStory(props);
  return {title: s.title+" | Indic Mind", description: s.teaser};
}

export default async function CasePage(props: Props) {
  const story = await getStory(props);
  const next = stories[(stories.indexOf(story)+1)%stories.length];
  const readings = story.lessons.map(slug=>({slug,title:syllabus.find(t=>t.slug===slug)!.title}));
  const reading = lessons.find(l=>l.slug===story.reading)!;
  const perspective = {title:reading.title,names:reading.views.map(([id])=>thinkers[id].name).join(" & ")};
  return <main className="im im-wrap lab">
    <Simulator key={story.slug} story={story} next={{slug:next.slug,title:next.title}} readings={readings} perspective={perspective}/>
  </main>;
}
