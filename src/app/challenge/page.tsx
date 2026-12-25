import "../social.css";
import {lessons} from "@/data/wisdom";
import {Challenge} from "./play";
export const metadata={title:"How well do you know me? | Indic Mind",description:"Play five short dilemmas with a friend. Predict their answers and compare your instincts."};
export default function ChallengePage(){
  return <main className="im social">
    <div className="im-label">Friend challenge · Five dilemmas</div>
    <h1>How well do you <em>know me?</em></h1>
    <Challenge catalog={lessons.map(({slug,title,scene,topic})=>({slug,title,scene,topic}))}/>
  </main>
}
