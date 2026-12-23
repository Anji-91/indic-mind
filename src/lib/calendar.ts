import editions from "../data/passages.json" with {type:"json"};
import {practice} from "../data/practice";

const exercises=[
  ["A first impression","Which line did you agree with most quickly? What would someone who disagrees ask you to explain?"],
  ["Reading closely","Put the verse in your own words. Which word was hardest to translate into the language you use at home?"],
  ["A test case","Think of a decision from yesterday. If you followed this verse literally, what would you have done differently?"],
  ["A second voice","Write the strongest objection a friend could raise to this passage. Which part of it survives the objection?"],
  ["In practice","Choose a small action you could try today. What would count as evidence that it helped?"],
  ["Historical distance","Which assumption in this old translation feels unfamiliar today? How does that change your reading?"],
  ["A question of scope","Describe a situation where taking this advice too far could make matters worse."],
  ["The cost of a choice","Who might find this teaching easiest to follow? What resources or freedoms might they have?"],
  ["Turning inward","Imagine offering this verse to yourself a year ago. Where would you have welcomed it or resisted it?"],
  ["An ordinary scene","Describe a moment on a journey, at work or at home that brings this passage to life."],
  ["A missing voice","Whose experience might complicate this teaching? Write one sentence from their point of view."],
  ["Beyond agreement","Which habit would be hardest to change if you took this passage seriously?"],
  ["A conversation","Turn this teaching into an open question you could put to someone you trust."],
  ["Evidence and belief","What could you verify from experience here, and what would you have to take on trust?"],
  ["Return to a note","Compare this verse with a belief you held last month. Would you qualify that belief today?"],
  ["The language of the text","Which image or phrase carries the argument? Try replacing it with an example from your life."],
  ["A fair reading","Describe the most generous interpretation you can give this verse. Where do you still disagree?"]
];
export const book=editions.find(b=>b.title==="Dhammapada")!;
const starter=practice.map(([verse,title,prompt])=>{
  const passage=book.passages.find(p=>p.address===String(verse));
  if(!passage) throw new Error("Missing daily verse "+verse);
  return {verse:passage.address,title,prompt,text:passage.text};
});
const used=new Set(starter.map(p=>p.verse));
const remaining=book.passages.filter(p=>!used.has(p.address) &&
  !/woman|women|wife|kill|slay|sex|disease|suicide|caste|female|lepro|whip|corpse|dung|naked|punish|slave|womb|maiden/i.test(p.text));
// Spread the remaining selections over the entire edition, including joined verse numbers.
const count=365-starter.length;
export const calendar=[...starter,...Array.from({length:count},(_,i)=>{
  const passage=remaining[Math.floor(i*remaining.length/count)];
  const [title,prompt]=exercises[i%exercises.length];
  return {verse:passage.address,text:passage.text,title:title+" · "+passage.address,prompt};
})];
if(new Set(calendar.map(p=>p.text)).size!==365) throw new Error("Duplicate daily reading");
