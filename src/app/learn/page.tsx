import { paths, syllabus } from "@/data/curriculum";
import { Curriculum } from "./course";
import { Practice } from "./practice";
import "./learn.css";

export const metadata = {
  title: "Learning paths | Indic Mind",
  description: "Study uncertainty, human behavior and strategy in 15 practical, self-paced lessons.",
};

export default function Learn() {
  return <main className="im im-wrap course-index">
    <div className="im-label"><span/>{paths.length} paths · {syllabus.length} lessons</div>
    <h1>Learning paths</h1>
    <p>Start with decision theory or choose a question you’re facing. Each lesson includes a worked example, a practice question and a prompt for your notebook.</p>
    <Curriculum items={syllabus} groups={paths}/>
    <Practice/>
    <a className="im-next" href="/paths/">Explore 100 everyday dilemmas through Indian philosophy <span>→</span></a>
  </main>;
}
