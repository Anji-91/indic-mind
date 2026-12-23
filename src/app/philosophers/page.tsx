import {thinkers} from "@/data/wisdom";
import { Directory } from "../browse";
export const metadata={title:"50 philosophers and their ideas | Indic Mind"};
export default function Page(){return <Directory thinkers={thinkers.map(({slug,name,idea,school,argument})=>({slug,name,idea,school,argument}))}/>}
