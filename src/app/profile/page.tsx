import "../social.css";
import {lessons} from "@/data/wisdom";
import {History} from "./history";
export const metadata={title:"My patterns | Indic Mind",robots:{index:false}};
export default function Profile(){
  return <main className="im social"><div className="im-label">My patterns · On this browser</div>
    <h1>When do you <em>reconsider?</em></h1>
    <p>Each saved dilemma counts once. Replacing a round updates the pattern. Only this browser can see your history.</p>
    <History items={lessons.map(({slug,title,topic})=>({slug,title,topic}))}/>
  </main>
}
