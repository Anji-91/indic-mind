import type {Challenge} from "./weekly";

export const reasons = ["Personal information","Harassment","Spam","Other concern"];
export const replyKinds = ["Ask a question","Offer another view","Share evidence","Reconsider"];
export type Entry = {
  id:string; alias:string; created:string; parent:string|null;
  body:string; first:number|null; second:number|null; tag:string|null;
  mine:boolean; reported:boolean;
};
export type Room = {
  day:string; today:string; alias:string|null; slug:string; title:string;
  topic:string; scene:string; twist:string; choices:string[];
  posts:Entry[]|null; count:number; suspended:boolean;
};
export type History = Challenge & {chance:number; mm:number|null; score:number|null};
export type Forecast = {
  event:Challenge; chance:number|null; average:number|null;
  count:number; history:History[]; meanScore:number|null; resolved:number;
};
export type Review = {
  id:string; alias:string; created:string; body:string; reports:string;
  day:string; hidden:number; suspended:number;
};
