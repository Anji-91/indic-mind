import raw from "../data/turns.json" with {type:"json"};

import {scheduledSlug,readRounds} from "./round-clock.ts";
import type {SavedRound} from "./round-clock.ts";
export {storageKey,indiaIndex,dueForReview,type SavedRound} from "./round-clock.ts";

export const turns:Record<string,{choices:string[];twist:string}>=raw;
const schedule=Object.keys(turns);
export const dailySlug=(day:number)=>scheduledSlug(day,schedule);
export const parseSaved=(source:string|null)=>readRounds(source,turns);
export function viewToRecall(round:SavedRound){
  return (schedule.indexOf(round.slug)+round.review)%2;
}
