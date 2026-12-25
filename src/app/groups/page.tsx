import "../social.css";
import {lessons} from "@/data/wisdom";
import {Groups} from "./groups";
import "./groups.css";
export const metadata={title:"Trainer challenges & private groups | Indic Mind",description:"Play two dilemmas with your group. Compare anonymous first and final choices, then return for a rematch."};
export default function Page(){
  return <main className="im social groups"><Groups items={lessons.map(({slug,scene,title})=>({slug,scene,title}))}/></main>
}
