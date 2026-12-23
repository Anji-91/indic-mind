import {thinkers,lessons} from "@/data/wisdom";
import { Paths } from "../browse";
export const metadata={title:"Learning paths · 100 everyday dilemmas | Indic Mind"};
export default function Page(){return <Paths thinkers={thinkers.map(p=>p.name)} lessons={lessons.map(({slug,title,scene,topic,views})=>({slug,title,scene,topic,views:views.map(([id])=>id)}))}/>}
