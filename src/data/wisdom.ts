import introductions from "./introductions.json" with { type: "json" };
import dilemmas from "./dilemmas.json" with { type: "json" };

export const thinkers = [
  {
    slug: "buddha", name: "Gautama Buddha", school: "Early Buddhism", idea: "What holds the self together?",
    reading: "Think of a childhood photograph. The body has changed, the feelings have passed, and even the memory of that afternoon may have gone. Which part of the picture could you point to as the permanent owner of all these changes?",
    argument: "Early Buddhist analysis sorts our experience into five groups — bodily form, feeling, perception, mental formations and consciousness. Each changes under conditions we can only partly control. Treating any one as an enduring self makes its changes a personal threat.",
    tension: "How can a promise still bind me tomorrow? One Buddhist response appeals to causal continuity. The promise I make today shapes what happens next, even if no unchanging owner travels between the two moments.",
    source: "https://plato.stanford.edu/entries/buddha/", reference: "Stanford Encyclopedia of Philosophy · Buddha, §3"
  },
  {
    slug: "shankara", name: "Adi Shankara", school: "Advaita Vedanta", idea: "What knows that a thought has changed?",
    reading: "You hear a bell, then silence. Both are known. Now try to turn your attention toward the knowing itself. Anything you pick out, even a quiet sensation behind your eyes, becomes one more thing you notice.",
    argument: "Shankara distinguishes the objects of experience from the awareness by which they appear. We routinely assign features of a body or mind to the self. For Advaita, inquiry discloses the identity of the deepest self, ātman, with brahman, the nondual reality.",
    tension: "The bell exercise raises a question. It cannot establish on its own that awareness is one across all beings. Shankara’s argument also depends on how he reads the Upanishads.",
    source: "https://plato.stanford.edu/entries/shankara/", reference: "Stanford Encyclopedia of Philosophy · Śaṅkara"
  },
  {
    slug: "patanjali", name: "Patanjali", school: "Classical Yoga", idea: "Can we learn to let a thought go?",
    reading: "Try to follow a single sound until it fades. A plan for tomorrow interrupts. A moment later comes a judgment about how poorly you concentrate. Which of those events did you choose?",
    argument: "In the Yoga Sutras, mental movements can be stilled through sustained practice and dispassion. Practice steadies attention. Dispassion loosens the pull of the experiences we chase. The two work together whenever we return to an object without demanding a particular feeling.",
    tension: "A few quiet minutes are a small experiment. Classical Yoga has a much larger aim, the liberation of the conscious seer from identification with the workings of nature, including the mind.",
    source: "https://iep.utm.edu/yoga/", reference: "Internet Encyclopedia of Philosophy · Yoga Sutras, I.2–4 and I.12–16"
  },
  {
    slug: "nagarjuna", name: "Nagarjuna", school: "Madhyamaka", idea: "Could anything exist on its own?",
    reading: "A ticket lies on a table. Its paper has barely changed by tomorrow, yet it may no longer get you on a train. Where in the paper was the power to travel?",
    argument: "Nagarjuna examines what it would mean for things to have an independent nature, or svabhāva. The ticket depends on its parts, on causes and on shared conventions. Calling it empty points to the absence of a nature it could possess entirely on its own.",
    tension: "An empty ticket can still get you home. Conventional distinctions matter. Even emptiness depends on the things we describe as empty, so treating it as a hidden substance would repeat the original mistake.",
    source: "https://plato.stanford.edu/entries/nagarjuna/", reference: "Stanford Encyclopedia of Philosophy · Nāgārjuna, §2"
  },
  ...introductions
];

const originals = [
  {slug:"comparison", title:"Why does a friend’s success sting?", scene:"A friend gets the job you wanted. You type congratulations, then quietly close the chat.",
    views:[[0,"Watch the sequence from unpleasant feeling to wanting their life. At what point did the news become a verdict on you?"],[2,"Yoga Sutra I.33 suggests cultivating friendliness toward the happy. Try naming one specific thing you are glad your friend gets to experience."]],
    prompt:"What could you celebrate for your friend while still admitting what you wanted?"},
  {slug:"identity", title:"Am I the same person I was ten years ago?", scene:"An old friend insists you have changed. Part of you agrees. Another part wonders who else you could be.",
    views:[[0,"Trace one habit back to an earlier choice. A chain of causes can connect the two versions of you without a permanent core."],[1,"Shift the question from what changed to what knows the change. Advaita takes awareness itself to be fundamental."]],
    prompt:"Which view better explains your sense of continuity, and where does it struggle?"},
  {slug:"focus", title:"Why do I keep reaching for my phone?", scene:"You sit down to work and find yourself checking for messages before you have read a line.",
    views:[[2,"Choose one sentence as your object of attention. Each time you wander, practise returning without looking for the reward of perfect focus."],[3,"Examine the label ‘distracted person’. What happens to the behaviour when you change the room, the alerts or the difficulty of the task?"]],
    prompt:"Change one condition for ten minutes. What happens to the urge?"},
  {slug:"criticism", title:"Does one mistake make me a failure?", scene:"A colleague spots an error in your work. By the time you get home you are questioning your entire career.",
    views:[[1,"The judgment of failure is itself something you can observe. Consider the difference between that judgment and the awareness in which it appears."],[3,"A mistake depends on an aim, a standard and a sequence of events. Which of those would turn a missed detail into a permanent quality of a person?"]],
    prompt:"How would you describe the repair you owe without using a label for yourself?"},
  {slug:"anger", title:"Should I reply while I’m angry?", scene:"A sharp message arrives just before dinner. You have a devastating reply ready.",
    views:[[0,"Separate the heat in your face, the interpretation of the message and the wish to hurt back. Which has already changed since you started reading?"],[2,"Read your draft through the discipline of non-harming. Keep the sentence that names the problem and examine what the others would do."]],
    prompt:"What boundary would you still want to communicate tomorrow?"},
  {slug:"ambition", title:"Can I work hard without chasing praise?", scene:"Your project is finished. You spend the evening refreshing a page to see who liked it.",
    views:[[2,"Practice and dispassion can coexist. Try specifying the work you will repeat tomorrow even if today’s response is silence."],[1,"Notice how easily a public description of the work becomes a private description of who you are. What is aware of that shift?"]],
    prompt:"What would count as good work if nobody saw the numbers?"},
  {slug:"change", title:"What makes a place feel like home?", scene:"You return to your old street. The house is there, but the neighbours have moved away.",
    views:[[3,"Look for home in the building, the people and the routines. Its dependence on all three helps explain how the same address can feel unfamiliar."],[0,"Notice the wish for a pleasant experience to return exactly as it was. What does holding on to that wish add to the sadness of the visit?"]],
    prompt:"Which small ritual from that street could you carry into your present life?"}
] as const;

export type Lesson = {
  slug:string;
  title:string;
  scene:string;
  topic:string;
  views:readonly (readonly [number,string])[];
  prompt:string;
};
const topics=["Work","Identity","Attention","Work","Relationships","Work","Identity"];
export const lessons:Lesson[]=[
  ...originals.map((item,i)=>({...item,topic:topics[i]})),
  ...dilemmas.map(item=>({
    ...item,
    views:item.views.map(({thinker,text})=>{
      const id=thinkers.findIndex(p=>p.slug===thinker);
      if(id<0) throw new Error("Unknown thinker "+thinker);
      return [id,text] as const;
    })
  }))
];
export const profile = (i:number) => "/philosophers/" + thinkers[i].slug + "/";
export const lesson = (i:number) => "/wisdom/" + lessons[i].slug + "/";
