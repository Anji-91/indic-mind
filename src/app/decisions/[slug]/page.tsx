import type { Metadata } from "next";
import { notFound } from "next/navigation";
import decisions from "@/data/technology-decisions.json";
import CouncilSession from "../../council/session";
import CopyCaseLink from "./copy-case-link";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return decisions.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;

async function getDecision({ params }: Props) {
  const { slug } = await params;
  return decisions.find(item => item.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = await getDecision(props);
  const title = item.question + " | " + item.person + " · Indic Mind";
  return { title, description: item.guide, openGraph: { title, description: item.guide, type: "article" } };
}

export default async function PublishedDecision(props: Props) {
  const item = await getDecision(props);
  return <main className="council-page">
    <nav className="nav shell"><a className="wordmark" href="/"><span>i</span> indic mind</a>
      <a className="quiet-button" href="/council/">Ask your own question ↗</a></nav>
    <div className="shell public-decision">
      <header><p className="eyebrow">Technology decisions · {item.person}</p>
        <h1>{item.question}</h1>
        <CopyCaseLink slug={item.slug} />
      </header>
      <CouncilSession question={item.question} publishedAngle={item.label} />
      <section className="case-examples"><h2>Another decision</h2>
        {decisions.filter(other => other !== item).map(other =>
          <a href={"/decisions/" + other.slug + "/"} key={other.slug}>{other.question} ↗</a>)}
      </section>
    </div>
  </main>;
}
