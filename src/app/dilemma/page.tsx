import "../social.css";
import {lessons} from "@/data/wisdom";
import {turns} from "@/lib/dilemma";
import { DailyDilemma } from "./round";
import "./round.css";

export const metadata={
  title:"The Daily Dilemma | Indic Mind",
  description:"Make a choice, uncover one new detail and see if you change your mind. A free two-minute philosophy exercise each day."
};

export default function DilemmaPage(){
  const briefs=Object.keys(turns).map(key=>{
    const {slug,title,scene,topic}=lessons.find(p=>p.slug===key)!;
    return {slug,title,scene,topic};
  });
  return <main className="im"><DailyDilemma lessons={briefs}/></main>
}
