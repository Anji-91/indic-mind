export type LifeConcern = { id: string; label: string; questionId: string; framing: string; prompt: string };

export const lifeConcerns: LifeConcern[] = [
  { id: "fear", label: "Fear", questionId: "fear-and-freedom", framing: "When fear narrows the world, philosophy can help you look at the narrowing itself.", prompt: "What is fear asking you to assume before you act?" },
  { id: "purpose", label: "Purpose", questionId: "purpose-and-work", framing: "Purpose is not only a private feeling; it is also shaped by the structures that make action possible.", prompt: "Which part of your work is yours to choose, and which part needs changing around you?" },
  { id: "identity", label: "Identity", questionId: "self-and-change", framing: "A changing self can be understood as a problem, a process, or an opening for inquiry.", prompt: "What do you call ‘you’ that has already changed?" },
  { id: "justice", label: "Justice", questionId: "purpose-and-work", framing: "The starter pack touches justice through dignity and equal participation, but the evidence base is still deliberately small.", prompt: "What would make a system more dignified for the people inside it?" },
  { id: "consciousness", label: "Consciousness", questionId: "self-and-change", framing: "Different traditions ask whether awareness is another changing process or something categorically different.", prompt: "What is the difference between noticing an experience and owning it?" }
];
