export type ThoughtNode = { id: string; label: string; kind: "question" | "tradition" | "concept" | "source"; x: number; y: number; description: string };
export type ThoughtEdge = { from: string; to: string; relation: string; evidence: string };

export const thoughtNodes: ThoughtNode[] = [
  { id: "q-fear", label: "fear", kind: "question", x: 110, y: 160, description: "What can I do with fear?" },
  { id: "q-work", label: "meaningful work", kind: "question", x: 110, y: 350, description: "How should I think about meaningful work?" },
  { id: "q-self", label: "changing self", kind: "question", x: 110, y: 540, description: "Am I the same person when I change?" },
  { id: "buddhist", label: "Buddhist thought", kind: "tradition", x: 390, y: 120, description: "Attention to changing experience and attachment." },
  { id: "yoga", label: "Yoga philosophy", kind: "tradition", x: 390, y: 275, description: "Practice, affliction and steadiness of mind." },
  { id: "vedanta", label: "Vedānta", kind: "tradition", x: 390, y: 430, description: "Inquiry into witness, self and reality." },
  { id: "ambedkar", label: "Ambedkarite thought", kind: "tradition", x: 390, y: 585, description: "Liberty, equality, fraternity and social dignity." },
  { id: "attention", label: "attention", kind: "concept", x: 655, y: 110, description: "Where awareness is placed and trained." },
  { id: "action", label: "action", kind: "concept", x: 655, y: 260, description: "How conduct relates to results, duty and harm." },
  { id: "witness", label: "witness", kind: "concept", x: 655, y: 410, description: "A proposed distinction between awareness and changing experience." },
  { id: "dignity", label: "dignity", kind: "concept", x: 655, y: 560, description: "The social conditions for meaningful participation." },
  { id: "gita", label: "Gītā 2.47", kind: "source", x: 910, y: 250, description: "Source address for action and attachment to results." },
  { id: "sn", label: "SN 22.59", kind: "source", x: 910, y: 390, description: "Source address for changing aggregates and self." },
  { id: "brihad", label: "Bṛhad. 1.4.2", kind: "source", x: 910, y: 530, description: "Source address for inquiry into self and fear." }
];

export const thoughtEdges: ThoughtEdge[] = [
  { from: "q-fear", to: "buddhist", relation: "examines", evidence: "SN 22.59" },
  { from: "q-fear", to: "yoga", relation: "examines", evidence: "Yoga Sūtra 2.3" },
  { from: "q-fear", to: "vedanta", relation: "reframes", evidence: "Bṛhad. 1.4.2" },
  { from: "q-work", to: "action", relation: "asks about", evidence: "Bhagavad Gītā 2.47" },
  { from: "q-work", to: "ambedkar", relation: "widens toward", evidence: "Annihilation of Caste" },
  { from: "q-self", to: "buddhist", relation: "questions", evidence: "SN 22.59" },
  { from: "q-self", to: "witness", relation: "investigates", evidence: "Bṛhad. 3.4" },
  { from: "buddhist", to: "attention", relation: "cultivates", evidence: "SN 22.59" },
  { from: "yoga", to: "attention", relation: "disciplines", evidence: "Yoga Sūtra 2.3" },
  { from: "vedanta", to: "witness", relation: "proposes", evidence: "Bṛhad. 1.4.2" },
  { from: "ambedkar", to: "dignity", relation: "grounds", evidence: "Annihilation of Caste" },
  { from: "action", to: "gita", relation: "anchored by", evidence: "Gītā 2.47" },
  { from: "witness", to: "brihad", relation: "anchored by", evidence: "Bṛhad. 1.4.2" },
  { from: "attention", to: "sn", relation: "anchored by", evidence: "SN 22.59" }
];
