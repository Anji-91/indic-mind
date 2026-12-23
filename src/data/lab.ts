import type { Check, PathId } from "./curriculum";

type Option = { action: string; response: string };
export type Story = {
  slug: string;
  path: PathId;
  name: string;
  title: string;
  teaser: string;
  scene: string;
  opening: Option[];
  news: string;
  final: Option[];
  principle: string;
  insight: string;
  prompt: string;
  check: Check;
  lessons: string[];
  reading: string;
};

export const stories: Story[] = [
  {
    slug: "the-offer", path: "decisions", name: "The offer",
    title: "Would you take a ₹50,000 pay cut?",
    teaser: "Your best friend wants you to join a startup. Your parents count on your salary.",
    scene: "Your best friend offers you 10% of her startup. Your monthly pay would drop from ₹80,000 to ₹30,000. Your parents depend on you. She needs an answer by Friday.",
    opening: [
      {action: "Say yes and build it together", response: "She starts planning your first month. When you ask about payday, she shows you the company’s bank balance."},
      {action: "Keep my job and turn her down", response: "She asks what would make you reconsider. To put a number on it, you sit down together with both budgets."},
      {action: "Ask for a paid trial first", response: "She can offer a weekend project, but needs a full-time answer in a month. You ask how long she can pay a salary."}
    ],
    news: "The company can cover six months of pay. After that it needs new sales. Your household needs ₹45,000 a month and you have ₹1,20,000 in accessible savings. The shares can’t be sold today.",
    final: [
      {action: "Join now with a review in three months", response: "You get a real chance to shape the company. Agree on a savings floor with your family before you start. What would trigger a job search even if your friend wanted you to stay?"},
      {action: "Stay until sales can cover my costs", response: "You protect the household budget. The role may go to someone else. Name the sales evidence and date that would justify reopening the conversation."},
      {action: "Propose a small paid project alongside work", response: "You can learn how you work together, though evenings have a cost. Check that both roles allow it and agree on hours, pay and an end date."}
    ],
    principle: "Two clocks are ticking.",
    insight: "At the original offer, the ₹15,000 monthly gap would use up your savings in eight months if the salary continued. But only six months are funded. If pay stops then, you have ₹30,000 left, less than one month of essentials. Which clock did you notice first?",
    prompt: "What would need to be true before I could take a risk that affects someone else?",
    check: {
      question: "A fellowship pays ₹20,000 a month for three months. Costs are ₹30,000 a month. With ₹60,000 saved, how long can you cover costs if income then stops?",
      answers: ["Three months", "Six months", "Four months"], correct: 2,
      explanation: "You use ₹10,000 of savings each month for three months. The remaining ₹30,000 covers one more month at full cost."
    },
    lessons: ["decision-theory","negotiation","forecasting"], reading: "dream"
  },
  {
    slug: "late-night", path: "humans", name: "After dinner",
    title: "Why do you keep putting it off?",
    teaser: "You’ve promised yourself one hour of study every night. It’s Thursday and you haven’t started.",
    scene: "Your exam is in three weeks. Every evening, a quick look at the family chat eats up your study hour. Tonight you sit down with tea. Your phone lights up.",
    opening: [
      {action: "Set a strict one-hour timer", response: "You sit through the whole hour and underline two chapters. In the morning you can’t explain either one without the book."},
      {action: "Study on a video call with a friend", response: "Your friend gets you to the desk on time. You compare notes, but neither of you tries a question without looking."},
      {action: "Put my phone away and try one problem", response: "You start in under a minute. Halfway through you get stuck and copy the solution. It feels obvious once you’ve seen it."}
    ],
    news: "The next day, you score 2 out of 5 on an unfamiliar set. Starting is one problem. Knowing whether you learned anything is another.",
    final: [
      {action: "Try one question from memory after tea", response: "The tea gives you a precise moment to begin. Check the answer, mark the first step you missed and try a different example tomorrow."},
      {action: "Ask my friend to quiz me tomorrow", response: "A partner can catch gaps you miss. Ask for an unfamiliar question and make a backup plan for evenings when your friend is busy."},
      {action: "Block an hour to reread my weakest chapter", response: "Rereading can help you find a missing idea. Save the last five minutes for an attempt with the book shut. Otherwise familiarity can feel like mastery."}
    ],
    principle: "Starting and learning are separate wins.",
    insight: "A cue can get you to the desk. A fresh problem can tell you what stuck. Count starts and correct answers separately. If one rises while the other stays flat, you know which part to change.",
    prompt: "After which everyday moment will I practise, and what will I try without help tomorrow?",
    check: {
      question: "You’ve watched a tutorial on making a budget. Which test gives the best evidence that you can use it?",
      answers: ["Build one tomorrow for a different household without the video", "Recognise every step while replaying it", "Write down how confident you feel"], correct: 0,
      explanation: "A different household forces you to choose the steps yourself. Compare your result with the constraints and locate the first mistake."
    },
    lessons: ["habits","metacognition","motivation"], reading: "music"
  },
  {
    slug: "the-leaderboard", path: "systems", name: "The leaderboard",
    title: "Who deserves the credit?",
    teaser: "Your team rewards the fastest volunteer. Someone else quietly fixes the mistakes.",
    scene: "You promised a recommendation to whoever closed the most help requests. Dev closed 40. Tara closed 12 and stayed late helping returning students. The ceremony is tomorrow.",
    opening: [
      {action: "Give Dev the award as promised", response: "Dev is delighted. Tara asks whether a student who returns three times counts as three successes. You check the log."},
      {action: "Give Tara the award for unseen work", response: "Dev points out that you changed the rules after the work was done. To explain your decision you pull up the log."},
      {action: "Pause the award and hear both accounts", response: "Both say they followed the rule. Dev closed each ticket after replying. Tara waited until the student confirmed the problem was solved."}
    ],
    news: "Of Dev’s 40 requests, 16 reopened. None of Tara’s 12 reopened. Dev worked more hours and took different cases. A return visit can also mean the student felt safe asking for help.",
    final: [
      {action: "Honour the old rule and recognise support separately", response: "You keep a promise and make Tara’s work visible. Explain what will change next time, or the headline prize may keep encouraging rushed replies."},
      {action: "Ask an independent reviewer to hear both sides", response: "A review may uncover work the log missed. Set a deadline, publish the criteria and let both volunteers correct errors before a decision."},
      {action: "Ask both volunteers to share the recognition", response: "A joint award can recognise interdependence. Ask privately so that declining is possible. You still need a fair rule for the next cohort."}
    ],
    principle: "People learn what the score rewards.",
    insight: "Dev has 24 requests that stayed closed and Tara has 12. Neither count accounts for hours, difficulty or unreported problems. Separate the promise you made this week from the system you design for next week.",
    prompt: "What valuable work does my team’s main measure miss, and who could help me see it?",
    check: {
      question: "A library rewards short queues. Waiting times fall. What would help you spot an unintended cost?",
      answers: ["Put the fastest desk on a poster", "Ask visitors who left whether they received help", "Measure the same queue more often"], correct: 1,
      explanation: "A desk can shorten its queue by turning people away. Include visitors who left without a ticket so the check can detect that failure."
    },
    lessons: ["incentive-design","group-dynamics","institutional-economics"], reading: "scholarship"
  }
];

export function household(pay: number) {
  const monthly = 45000 - pay;
  const left = 120000 - 6 * monthly;
  return {monthly, left, extraMonths: Math.max(0, Math.floor(left / 45000))};
}

export const experiments = {
  humans: [
    ["Count minutes studied", "You log 60 minutes even if you spend the hour on familiar material. This tells you about time, but leaves recall untested."],
    ["Count evenings I started", "You can see whether the routine is taking hold. Five starts can still mean five attempts at the same easy problem."],
    ["Count fresh problems solved unaided", "You can see what transfers. Keep difficulty comparable and record attempts too, or a hard set may look like a bad week."]
  ],
  systems: [
    ["Reward every closed ticket", "One reply can earn a point. A volunteer can split one difficult issue into several easy tickets."],
    ["Penalise every reopened ticket", "A volunteer can discourage follow-up questions or avoid hard cases. What happens to the students who still need help?"],
    ["Sample students after a week", "You get evidence about lasting help. Some students won’t reply. Include unresolved tickets and let a teammate choose the sample."]
  ]
};
