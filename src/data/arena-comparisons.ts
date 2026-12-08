export type ArenaComparison = {
  questionId: string;
  leftIndex: number;
  rightIndex: number;
  agreement: string;
  disagreement: string;
  sharedQuestion: string;
  leftAssumption: string;
  rightAssumption: string;
};

export const arenaComparisons: ArenaComparison[] = [
  { questionId: "fear-and-freedom", leftIndex: 0, rightIndex: 1, agreement: "Both treat fear as something that can be examined rather than obeyed automatically.", disagreement: "The Buddhist framing emphasises changing experience and observation; the Yoga framing emphasises a disciplined path for quieting mental disturbance.", sharedQuestion: "What kind of practice helps attention become steadier without turning steadiness into another form of control?", leftAssumption: "Fear is better understood by seeing its processes clearly.", rightAssumption: "Mental patterns can be transformed through sustained discipline." },
  { questionId: "purpose-and-work", leftIndex: 0, rightIndex: 2, agreement: "Both resist reducing a meaningful life to private reward alone.", disagreement: "The Gītā comparison focuses on the quality and attachment of action; Ambedkar’s frame asks whether social conditions allow dignity and equal participation.", sharedQuestion: "Can personal discipline be meaningful when the surrounding institution is unjust?", leftAssumption: "Action can be purified of fixation on outcomes.", rightAssumption: "Meaning is inseparable from the social arrangements that shape freedom." },
  { questionId: "self-and-change", leftIndex: 0, rightIndex: 1, agreement: "Both take change seriously and challenge an unexamined idea of identity.", disagreement: "The Buddhist perspective loosens the search for a permanent essence; the Vedānta perspective keeps open the possibility of a witnessing principle.", sharedQuestion: "Does a useful account of continuity require a deeper self, or only a clearer view of change?", leftAssumption: "Identity is a process without a permanent core.", rightAssumption: "Awareness may not be reducible to the traits and states it knows." }
];
