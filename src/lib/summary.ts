import type {SavedRound} from "./round-clock.ts";

export function weeklySummary(rounds:SavedRound[],today:number){
  const recent=rounds.filter(r=>r.day<=today&&r.day>today-7);
  return {played:recent.length,changed:recent.filter(r=>r.first!==r.second).length,
    days:Array.from({length:7},(_,i)=>recent.filter(r=>r.day===today-6+i).length)};
}
