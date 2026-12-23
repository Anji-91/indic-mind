export const storageKey="indic:rounds:v1";
export const autoKey="indic:auto-save:v1";
const ms=86400000;
export function indiaIndex(time=Date.now()){
  return Math.floor((time+19800000-Date.UTC(2026,11,17))/ms);
}
export function scheduledSlug(day:number,schedule:string[]){
  // 37 and 100 are coprime, so topics alternate without repeating a case.
  const index=(day*37+7)%schedule.length;
  return schedule[(index+schedule.length)%schedule.length];
}
export type SavedRound={slug:string;day:number;first:number;second:number;review:number;lastReview?:number};
export function readRounds(source:string|null,known:object):SavedRound[]{
  const value:unknown=JSON.parse(source??"[]");
  if(!Array.isArray(value))throw Error("Invalid saved rounds");
  return value.filter(r=>r&&typeof r.slug==="string"&&Object.hasOwn(known,r.slug)&&
    Number.isSafeInteger(r.day)&&[0,1,2].includes(r.first)&&[0,1,2].includes(r.second)&&
    [0,1,2].includes(r.review));
}
export function dueForReview(round:SavedRound,today:number){
  return (round.lastReview===undefined||today>round.lastReview) && round.review<2 && today-round.day >= (round.review===0?1:7);
}
