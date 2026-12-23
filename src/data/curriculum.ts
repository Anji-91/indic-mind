export const paths = [
  {
    id: "decisions",
    title: "Decisions & Uncertainty",
    description: "Weigh trade-offs, update your beliefs and make forecasts you can test.",
  },
  {
    id: "humans",
    title: "Human Behavior",
    description: "Understand what drives us, from daily habits to the way we act in groups.",
  },
  {
    id: "systems",
    title: "Strategy & Systems",
    description: "Anticipate other people’s moves and design rules that help people cooperate.",
  },
] as const;

export type PathId = typeof paths[number]["id"];
export type Check = {
  question: string;
  answers: [string, string, string];
  correct: number;
  explanation: string;
};
export type Topic = {
  slug: string;
  path: PathId;
  title: string;
  question: string;
  intro: string;
  concepts: [string, string][];
  example: [string, string, string];
  caution: string;
  check: Check;
  prompt: string;
  reading: [string, string][];
  related: string;
};

export const topics: Topic[] = [
  {
    slug: "decision-theory",
    path: "decisions",
    title: "Decision theory",
    question: "Should you book a bigger hall before tickets sell?",
    intro: "Your college festival is six weeks away. The larger hall might pay for itself twice over, or leave a hole in the budget. A good decision starts with a comparison you could defend even if the evening goes badly.",
    concepts: [
      ["Map the options", "A decision tree separates what you control from what you have to estimate. Draw one branch per action. From each action, branch again for the possible states of the world. Include the option of doing nothing and count costs from today onward."],
      ["Weight each outcome", "Expected value is the sum of each payoff multiplied by its probability. The states must cover all the possibilities without overlap. Comparing averages is useful when the units mean roughly the same to you across outcomes."],
      ["Ask what a loss would cost you", "Expected utility uses a personal value for each outcome. Losing the last ₹5,000 in a club account may hurt far more than gaining another ₹5,000 helps. A hard budget limit can even rule out an option before you compare averages."],
    ],
    example: ["The price of a bigger room", "Take the small hall as your baseline. With high demand the upgrade earns an extra ₹12,000 after costs. With low demand it loses ₹6,000. If comparable festivals filled the larger room half the time, the expected gain is 0.5 × ₹12,000 − 0.5 × ₹6,000 = ₹3,000.", "What probability would change your mind? Set the expected gain to zero. Solving 12,000p − 6,000(1 − p) = 0 gives p = ⅓. If your plausible range is 25% to 55%, presales could settle a question that matters."],
    caution: "If the hall sells out, that alone cannot tell you whether the original estimate was reasonable. Write down your assumptions before you see the result.",
    check: {
      question: "At 50% demand probability, what is the most a risk-neutral organiser should pay to learn demand perfectly before booking?",
      answers: ["₹6,000", "₹3,000", "₹12,000"],
      correct: 1,
      explanation: "Perfect information lets you upgrade only on high-demand nights, worth ₹6,000 on average. You already expect ₹3,000 by upgrading now. The difference is ₹3,000. An imperfect signal is worth at most that much.",
    },
    prompt: "Name two options you face. What probability would reverse your choice, and which loss would be unacceptable?",
    reading: [["Stanford Encyclopedia of Philosophy · Expected utility", "https://plato.stanford.edu/entries/rationality-normative-utility/"]],
    related: "behavioral-economics",
  },
  {
    slug: "bayesian-reasoning",
    path: "decisions",
    title: "Bayesian reasoning",
    question: "If a warning catches most delays, how much can you trust it?",
    intro: "A courier flags your order as likely to arrive late. You hear that its system flags 80% of late orders. To decide whether to find a backup, you need a different number. How many flagged orders actually arrive late?",
    concepts: [
      ["Choose a prior", "Start with the frequency of delays before the alert, using comparable routes and seasons. This prior probability represents what you already knew. A national average may fit your route poorly."],
      ["Compare likelihoods", "Ask how often you would see this alert if the parcel were late and how often you would see it if it were on time. Their ratio tells you how strongly the signal favors delay. A flag that appears equally often in both groups adds no evidence."],
      ["Update the denominator", "Bayes’ theorem gives the posterior, your probability after the signal. Multiply the prior by the chance of a flag given delay, then divide by the overall chance of a flag. Counting parcels makes the denominator visible."],
    ],
    example: ["Follow 1,000 parcels", "Suppose 100 arrive late. The system flags 80 of these. Of the 900 on time, it flags 10%, or 90. There are now 170 flagged parcels in front of you and 80 of them are late.", "The posterior is 80 ÷ 170, about 47%. The warning makes a delay much more likely than the original 10%. It still leaves a slightly better than even chance of being on time."],
    caution: "Two apps may be reporting the same courier scan. Counting both alerts as independent evidence would make you too confident. Ask what the second source actually observed.",
    check: {
      question: "On a different route half the parcels run late. The flag rates stay at 80% and 10%. Roughly what share of flagged parcels are late?",
      answers: ["47%", "80%", "89%"],
      correct: 2,
      explanation: "Out of 1,000 parcels there are 400 flagged delays and 50 flagged on-time arrivals. The new prior changes the result to 400 ÷ 450, about 89%.",
    },
    prompt: "Pick a belief you recently changed. What was your starting estimate? How likely would the same evidence be if your explanation were wrong?",
    reading: [["Penn State STAT 414 · Bayes’ theorem", "https://online.stat.psu.edu/stat414/Lesson06"]],
    related: "cognitive-biases",
  },
  {
    slug: "forecasting",
    path: "decisions",
    title: "Forecasting systems",
    question: "How can a team learn from a missed deadline?",
    intro: "“We should finish soon” is safe to say and hard to learn from. A forecasting system turns a hunch into a record that can be checked, updated and compared with a simple alternative.",
    concepts: [
      ["Define the finish line", "Specify the event, deadline, time zone and source of truth. Decide how to handle cancellation or missing records in advance. A binary question needs a clear yes or no when it resolves."],
      ["Start outside the project", "Look at a reference class of similar projects. Then ask which differences justify a move away from that base rate. Collect individual estimates before discussion, record the reasons and schedule updates when key evidence arrives."],
      ["Measure two things", "Calibration asks whether events assigned 70% happen about seven times in ten over many cases. Resolution asks whether your forecasts distinguish cases with different event rates. Always predicting the overall frequency can be calibrated and still miss useful distinctions."],
    ],
    example: ["A launch forecast", "Will the first public build appear in the release log by 6 pm IST on Friday? Six of ten similar builds shipped on time. Start at 60%. An early review clears a common blocker, so you record a judgment of 75% and the reason for the change.", "For a binary Brier score, encode yes as 1 and no as 0. Square the difference between probability and outcome. If it ships, the score is (0.75 − 1)² = 0.0625. If it slips, the score is 0.5625. Average scores over comparable questions. Lower is better."],
    caution: "Compare forecasts made at the same lead time. A Friday update has an information advantage over a Monday forecast. One surprise cannot establish a pattern of overconfidence.",
    check: {
      question: "Out of 100 events you forecast at 80%, only 60 occur. What does this group of forecasts suggest?",
      answers: ["The estimates ran high by 20 percentage points.", "Every missed forecast should have been 0%.", "The average Brier score must be 0.2."],
      correct: 0,
      explanation: "The observed frequency was 60%. Investigate the gap, including whether several outcomes shared one cause. The mean squared error here is (60 × 0.04 + 40 × 0.64) ÷ 100 = 0.28.",
    },
    prompt: "Write a yes-or-no forecast with a deadline, a resolution source, your probability and one update trigger. Add the outcome and score to this note after the deadline.",
    reading: [["Metaculus · How to forecast", "https://www.metaculus.com/how-to-forecast/"], ["Statistics How To · Brier score", "https://www.statisticshowto.com/brier-score/"]],
    related: "metacognition",
  },
  {
    slug: "behavioral-economics",
    path: "decisions",
    title: "Behavioral economics",
    question: "Why can the same price feel like a gain or a loss?",
    intro: "You see a ₹900 train fare twice. One screen advertises ₹100 off. Another adds ₹100 to the fare you expected. Identical tickets can invite surprisingly different reactions.",
    concepts: [
      ["Find the reference point", "Prospect theory describes how people may evaluate changes relative to a starting point such as an expectation, a quote or the status quo. Moving the starting point can change the experience of a deal even when the final amount stays fixed."],
      ["Look for asymmetry", "Loss aversion describes cases where a loss carries more weight than an equal gain around that reference point. The strength depends on the person and situation. It differs from risk aversion, which concerns preferences between uncertain and certain outcomes."],
      ["Change the frame", "Framing effects arise when equivalent descriptions shift choices. Write both offers in the same units, with the same time horizon and the same baseline. Then check if the original description contained real information, such as a restriction on refunds."],
    ],
    example: ["The ticket you already paid for", "You spent ₹900 on a non-refundable ticket. On departure day you would rather stay for a free workshop. Travelling will cost another ₹200. The original fare feels like a loss if you stay.", "Imagine someone gave you the same ticket this morning. Would you still pay ₹200 and give up the workshop? The ₹900 is a sunk cost in both futures. A resale option would change the calculation because you can still recover that money."],
    caution: "A person may keep a commitment out of courtesy or to protect a relationship. Look for consequences you left out before attributing a choice to bias.",
    check: {
      question: "The ticket can now be sold for ₹500 net. What is the financial cost of travelling compared with selling it and staying?",
      answers: ["₹700", "₹200", "₹1,100"],
      correct: 0,
      explanation: "Travelling means spending ₹200 and giving up ₹500 in proceeds. The original ₹900 payment is common to both options.",
    },
    prompt: "Describe one choice as a gain, then as a loss. Recalculate both futures starting today. Which differences survive?",
    reading: [["Daniel Kahneman · Maps of bounded rationality (PDF)", "https://www.nobelprize.org/uploads/2018/06/kahnemann-lecture.pdf"]],
    related: "incentive-design",
  },
{
    slug: "motivation",
    path: "humans",
    title: "Motivation",
    question: "Why did a volunteer stop showing up?",
    intro: "An enthusiastic volunteer quietly drops out after three meetings. One organiser wants to offer prizes. Another wants stricter attendance rules. Before either acts, what would you want to know?",
    concepts: [
      ["Ask what the work means", "Intrinsic motivation comes from interest in the activity itself. Extrinsic motivation involves a separate outcome. It can still feel personally meaningful. Someone may dislike sorting supplies and freely choose to do it because they care about the families receiving them."],
      ["Examine the conditions", "Self-determination theory highlights autonomy, competence and relatedness. Can I endorse what I am doing? Can I see myself getting better? Do I feel connected to someone here? Each question suggests a different way to help."],
      ["Separate desire from opportunity", "A missed meeting could reflect a late bus, caring responsibilities or a bad shift time. Ask what happened during the last attempt. Offer a small change and agree on what improvement would look like to the volunteer."],
    ],
    example: ["A missing piece of feedback", "Meera says she spends hours translating notices and never learns whether anyone reads them. She cares about the work and can make the meetings. She doubts her translations are useful.", "Offer a choice of notices and arrange for a reader to point out one clear passage and one confusing phrase. After two weeks, ask whether the feedback helped her judge her progress. Attendance alone would miss that information."],
    caution: "A reward can convey appreciation or feel controlling. Ask how it lands. A sense of purpose cannot make up for unfair pay or impossible working conditions.",
    check: {
      question: "A skilled volunteer says, “I care about the project, but they dictate every word.” Which change most directly supports autonomy?",
      answers: ["Post an attendance ranking.", "Agree on the goal and let them choose how to write.", "Add another compulsory training."],
      correct: 1,
      explanation: "Choosing the method gives real discretion within a shared goal. Training would be a better fit for a skill gap. A ranking may intensify pressure.",
    },
    prompt: "Choose a task you keep avoiding. Do you need more choice, clearer evidence of progress, a connection to others or a practical obstacle removed? Design one test.",
    reading: [["Center for Self-Determination Theory · An overview", "https://selfdeterminationtheory.org/theory"]],
    related: "incentive-design",
  },
  {
    slug: "habits",
    path: "humans",
    title: "Habit formation",
    question: "Why does a good intention disappear after a busy day?",
    intro: "You plan to review one decision every evening. By bedtime you have remembered to charge your phone and lock the door, yet the notebook is still closed. What makes those other actions easier to start?",
    concepts: [
      ["Notice the cue", "A cue is a feature of the situation, such as a place, a recurring event or the end of another action. Repeating a response in a stable context can strengthen the association until the context itself brings the action to mind."],
      ["Make repetition possible", "Choose a small, specific action. Make the first step easy to reach and give it an immediate benefit, such as seeing tomorrow’s first task clearly. Motivation helps you repeat the action while the association develops."],
      ["Watch for automaticity", "Frequency counts how often you act. Automaticity describes how little conscious prompting it takes to start. Track both. A daily alarm may produce a perfect record while the behavior still depends entirely on the reminder."],
    ],
    example: ["One line after tea", "Leave the notebook beside your evening cup. When you put the cup in the sink, write one prediction about tomorrow. Each time, note whether you remembered before looking at your reminder.", "After a week you notice late shifts break the pattern because you skip tea. Try a cue that survives both schedules, such as plugging in your phone at home. Keep the writing task the same so the comparison is easier to interpret."],
    caution: "There is no universal deadline for forming a habit. A missed day is a chance to inspect the context. Resume at the next opportunity without doubling the task.",
    check: {
      question: "You open social media whenever you sit down to study. Which experiment directly changes that cue-response link?",
      answers: ["Promise to make up lost time on Sunday.", "Read about the benefits of concentration.", "Leave the phone outside and open a practice question as you sit down."],
      correct: 2,
      explanation: "The first change makes the familiar response harder and gives the same starting cue a different action. The other options leave the immediate situation intact.",
    },
    prompt: "Finish the sentence “After I ___, I will ___.” Where will the materials be? How will you tell when you need fewer reminders?",
    reading: [["UCL · How long does a habit take to form?", "https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/"]],
    related: "systems-design",
  },
  {
    slug: "metacognition",
    path: "humans",
    title: "Metacognition & learning",
    question: "Can you tell when you actually understand something?",
    intro: "A worked solution looks obvious until you close the book. Metacognition is your ability to think about your own thinking and use what you notice to steer the next attempt.",
    concepts: [
      ["Plan a test of understanding", "Define what success will look like. “Explain the result to a friend and solve a new case tomorrow” gives you more to test than “read the chapter.” Estimate your chances of doing it before you practise."],
      ["Monitor from memory", "Put the example out of sight. Retrieve the key steps, mark the first place you hesitate and compare with the explanation. Familiar wording can feel fluent even when you cannot generate the reasoning yourself."],
      ["Choose the next strategy", "If you forgot a definition, try spaced recall. If you can recite the formula but choose the wrong one, compare two similar problems and explain why their solutions differ. Repeat after a delay with fresh material."],
    ],
    example: ["The missing denominator", "After the courier lesson you predict an 8 in 10 chance of solving another alert problem. Next day you correctly count the flagged delays but divide by all parcels. You remembered the ingredients and missed the question.", "Draw a box around only the flagged parcels. Explain why this group is the denominator. Later, try a spam filter problem with different numbers. Keep a record of confidence and accuracy across several attempts to see if they line up."],
    caution: "Difficulty during practice can mean useful effort or genuine confusion. Check the answer, get feedback and try again later before judging whether the method helped.",
    check: {
      question: "Which is the strongest evidence you can transfer an idea?",
      answers: ["The explanation feels clear on a third reading.", "You solve an unfamiliar case after a delay and explain why the method fits.", "You recognise the original answer among four choices."],
      correct: 1,
      explanation: "A new case tests which method you select. The delay and the explanation make it harder to rely on a short-lived memory of the example.",
    },
    prompt: "Close this page after saving a prediction. What will you be able to explain tomorrow without help? Return to your notebook and record the first gap.",
    reading: [["Education Endowment Foundation · Metacognition and self-regulation", "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/metacognition-and-self-regulation/"], ["American Psychological Association · Six ways to study", "https://www.apa.org/ed/precollege/psychology-teacher-network/introductory-psychology/study-better"]],
    related: "bayesian-reasoning",
  },
  {
    slug: "cognitive-biases",
    path: "humans",
    title: "Cognitive biases",
    question: "Why does one vivid story outweigh a year of records?",
    intro: "A friend describes a disastrous train journey. Suddenly a route you take every week feels unreliable. Your mind has answered an easy question, “Can I recall a delay?”, in place of a harder one, “How often is this train late?”",
    concepts: [
      ["Availability", "A heuristic is a shortcut for making a judgment with limited time or information. Ease of recall can be useful when frequent events come to mind more often. Recency, emotion and repeated coverage can also make rare events easy to recall."],
      ["Anchoring", "A starting number can pull later estimates toward it. You might search for reasons a quoted price is plausible or adjust too little from it. Form an independent range from comparable cases before reading the quote."],
      ["Confirmation bias", "Once you favor an explanation, you may ask questions that mostly give it a chance to look right. Write down a rival explanation and look for an observation that the two accounts predict differently."],
    ],
    example: ["A delayed train", "A friend blames a new timetable for a two-hour delay. You find three more complaints online. These stories show that delays happen. They tell you little about the number of uneventful trips.", "Compare 30 rush-hour journeys before and after the change, using the same definition of late. Check for track work and compare a similar unchanged route. If both routes worsen together, the timetable story loses some force."],
    caution: "A vivid incident can reveal a genuinely new hazard. Check whether conditions have changed before relying on the old average. Calling a person biased does little to settle the evidence.",
    check: {
      question: "A vendor quotes ₹90,000 before your team estimates a job. What would best protect the estimate from anchoring now?",
      answers: ["Ask someone who has not seen the quote to price the work from comparable jobs.", "Subtract a standard 10% from the quote.", "Average everyone’s guesses after discussing the quote."],
      correct: 0,
      explanation: "An independent estimate gives you a separate reference. Everyone who saw the first number could carry the same anchor into the average.",
    },
    prompt: "What recent story changed your confidence? Write the missing denominator and one observation that would favor a rival explanation.",
    reading: [["Stanford Encyclopedia of Philosophy · Bounded rationality", "https://plato.stanford.edu/entries/bounded-rationality/"]],
    related: "forecasting",
  },
  {
    slug: "group-dynamics",
    path: "humans",
    title: "Group dynamics",
    question: "How can a team know the answer and still vote against it?",
    intro: "Everyone on a committee has read a venue’s sales pitch. One member knows about a broken lift. Another knows the last bus leaves early. The group spends most of the meeting discussing the view.",
    concepts: [
      ["Trace who knows what", "Shared information has many potential speakers. A fact known to one person has just one chance to enter the conversation. In a hidden profile problem, pooling those separate facts can reverse the choice that looks best to each person alone."],
      ["Notice social influence", "You may follow the majority because you think they have better information or because disagreement feels costly. Early public votes blur those motives. A row of matching opinions may trace back to one influential speaker."],
      ["Separate discovery from agreement", "Ask for private initial judgments. Give each person a turn to add one fact others might lack. Distinguish direct observations from interpretations, then revise preferences. Record the strongest remaining objection."],
    ],
    example: ["Choosing a venue", "Venue A is scenic and cheap. Venue B has a working lift and later transport. The organiser first collects facts about access, travel and cost, without asking for a vote. Two members reveal the problems at A.", "The committee checks whether repairs are confirmed and asks attendees what access they need. Once step-free access becomes an explicit condition, the group can evaluate A against it before trading off price and scenery."],
    caution: "A round of speaking can surface a rumor as easily as a fact. Ask who can verify it. Silence may reflect power differences or missing information.",
    check: {
      question: "Five people cite the same supplier report. A sixth visited the factory. How many distinct evidence sources have you heard about?",
      answers: ["One, because the majority agreed.", "Six, because six people spoke.", "Two, with independence still to check."],
      correct: 2,
      explanation: "There is one report and one visit. Ask whether the visitor observed the relevant process directly or heard the report repeated.",
    },
    prompt: "Map an upcoming group decision. Who might hold a fact nobody else has, and how could you make it easier for them to share it?",
    reading: [["Stasser & Stewart · Discovering hidden profiles in groups", "https://experts.umn.edu/en/publications/discovery-of-hidden-profiles-by-decision-making-groups-solving-a-/"]],
    related: "game-theory",
  },
  {
    slug: "leadership",
    path: "humans",
    title: "Leadership psychology",
    question: "What does your reaction to bad news teach the room?",
    intro: "A junior analyst spots a mistake in a report you approved. Your first response affects the correction today. It also gives everyone watching a reason to speak up or stay quiet next time.",
    concepts: [
      ["Understand the interpersonal risk", "Psychological safety is a shared belief that people can take interpersonal risks such as admitting uncertainty or challenging a plan. A leader who controls assignments or evaluations can underestimate the personal stakes of a small correction."],
      ["Make uncertainty specific", "Name the assumption you are least sure of and ask who has evidence against it. Let people write first or speak privately. When you offer your view last, others have more space to share an independent judgment."],
      ["Pair candor with standards", "Thank the person who raised the issue. Establish what happened, agree on a repair and assign a follow-up. Investigate repeated carelessness fairly. A safe conversation can still set a demanding standard for the work."],
    ],
    example: ["A duplicated row", "The analyst finds a duplicate entry before a client meeting. You say, “Thanks for catching it. Which totals change? I’ll handle the client update. Can you check the other tabs with me by three?”", "At the next meeting, show the corrected totals and the new duplicate check. Ask the team privately what still feels risky to report. The visible repair tells people what happens when they speak."],
    caution: "An increase in reported mistakes could mean more mistakes, better reporting or both. Compare reports with independent quality checks and time to resolution.",
    check: {
      question: "A manager invites criticism but publicly mocks the first objection. What should the manager do first?",
      answers: ["Offer a prize for the next objection.", "Declare the lack of further objections a consensus.", "Acknowledge the dismissal, apologise and revisit the concern on its merits."],
      correct: 2,
      explanation: "Repair the social cost the manager just created. A public invitation loses credibility when people see a penalty for using it.",
    },
    prompt: "Write the first two sentences you want to say when someone challenges your plan. What action afterward would show that you listened?",
    reading: [["Harvard Business School · Building psychological safety", "https://www.library.hbs.edu/working-knowledge/four-steps-to-build-the-psychological-safety-that-high-performing-teams-need-today"]],
    related: "institutional-economics",
  },
{
    slug: "game-theory",
    path: "systems",
    title: "Game theory",
    question: "Why would two cafés both choose a costly price war?",
    intro: "Two cafés on the same street can hold their prices or offer a discount. Each owner controls one decision. The return on that decision depends on what the other café does.",
    concepts: [
      ["Describe the game", "Identify the players, their available actions, what each knows and when they move. Express the outcomes as payoffs each player cares about. A table is useful for simultaneous choices. A tree is useful when the second player sees the first move."],
      ["Find a best response", "Hold the other player’s action fixed. Which choice gives you the highest payoff? Repeat for every action the other player could take. A strictly dominant action beats all your alternatives in every case."],
      ["Check for equilibrium", "At a Nash equilibrium each player is already making a best response to the others. Nobody gains by changing alone. An equilibrium can be inefficient, and some games have several equilibria or require randomizing over actions."],
    ],
    example: ["Read the payoffs", "In hundreds of rupees of daily profit, both holding prices gives each 6. A lone discounter earns 8 and the other café earns 2. If both discount, each earns 4.", "Against a café holding its price, discounting wins 8 against 6. Against a discounter it wins 4 against 2. Both owners face that same comparison. Both discounting is stable even though both could earn more in the other symmetric outcome."],
    caution: "This one-day model omits repeat customers, capacity and future responses. Change the assumptions before applying the conclusion to a real business.",
    check: {
      question: "A promotion now costs the discounter an extra 3 payoff units, whether or not the rival discounts. What is your best response?",
      answers: ["Always discount.", "Hold the price in either case.", "Copy the rival."],
      correct: 1,
      explanation: "If the rival holds, discounting earns 5 against 6. If the rival discounts, it earns 1 against 2. A change in costs has reversed the dominant action.",
    },
    prompt: "Draw a two-by-two table for a recurring disagreement. Which outcome is stable? Which payoff have you guessed without asking?",
    reading: [["Stanford Encyclopedia of Philosophy · Game theory", "https://plato.stanford.edu/entries/game-theory/"]],
    related: "group-dynamics",
  },
  {
    slug: "negotiation",
    path: "systems",
    title: "Negotiation",
    question: "What if you cannot agree on price?",
    intro: "A client wants a lower quote for an illustration. You need the project to be worth the time. Before splitting the difference, find out which parts of the work matter most to each of you.",
    concepts: [
      ["Price your alternative", "Your BATNA is your best alternative to a negotiated agreement. Make it concrete and check that it is available. Your reservation point is the least attractive deal you would accept given that alternative, including time, effort and uncertainty."],
      ["Locate possible agreement", "If your minimum for a fixed scope is ₹8,000 and the buyer can pay at most ₹9,000, the interval between them is the zone of possible agreement. Often you know only your own boundary. Ask about constraints before assuming the other side’s limit."],
      ["Trade across issues", "A position is a stated demand. An interest is the reason behind it. Offer two packages you value similarly with different terms, such as speed and revision rounds. A preference can reveal which term is worth trading."],
    ],
    example: ["A deadline with a reason", "Another confirmed job would pay ₹7,000 net for the week. The proposed rush project requires ₹2,000 of extra help. With other costs equal, a ₹9,000 fee leaves you indifferent. The client has ₹8,500.", "You learn the client needs one image for a launch and the rest later. Staging the delivery removes the rush cost. Offer ₹8,500 staged with one revision, or ₹9,500 for the full rush order with a smaller revision window. Check whether the new schedule conflicts with future work."],
    caution: "A walk-away point is different from a target. Recheck your actual alternative before making a commitment. Avoid inventing a competing offer to manufacture leverage.",
    check: {
      question: "The alternative job falls through. What changes immediately?",
      answers: ["You must reassess your best remaining option and reservation point.", "The client’s budget rises.", "Every offer becomes worth accepting."],
      correct: 0,
      explanation: "Your fallback changed. Time off, another lead or your own project may still have value. The client’s constraints can remain exactly as they were.",
    },
    prompt: "Write down a real fallback, your minimum acceptable package and two offers with different terms. What question could reveal the other person’s priority?",
    reading: [["Harvard Program on Negotiation · Counteroffers and alternatives", "https://www.pon.harvard.edu/daily/dealmaking-daily/how-to-counteroffer-in-business-negotiation/"]],
    related: "motivation",
  },
  {
    slug: "systems-design",
    path: "systems",
    title: "Systems design",
    question: "Why does a faster help desk still have a growing queue?",
    intro: "Your support team closes more tickets every week, yet customers wait longer. Look beyond individual performance to the way work arrives, accumulates and returns.",
    concepts: [
      ["Count the stock and flows", "A stock is an amount at a point in time, such as unresolved tickets. Flows change it over a period. Tomorrow’s backlog equals today’s backlog plus incoming and reopened tickets minus closures. Count each transition once."],
      ["Follow feedback", "A reinforcing loop amplifies change. A longer queue can create pressure to rush, leading to incomplete replies, more reopens and an even longer queue. A balancing loop counteracts change, as when a large queue triggers extra support."],
      ["Respect delays", "Hiring today may add training work before it adds capacity. A delayed response can cause overshooting if you keep adjusting before earlier changes take effect. Track leading signals alongside slower outcomes."],
    ],
    example: ["What actually drains the queue?", "Start with 120 tickets. Each day 40 new tickets arrive, 15 reopen and 50 close. The queue grows by five per day. A quality check might slow closures to 46 while cutting reopens to four.", "Under those assumptions the queue shrinks by two per day. Pilot the check on one category. Measure reopens over a full return window, the age of the oldest ticket and whether customers actually get a solution."],
    caution: "The arithmetic assumes steady rates and enough work to process. A falling backlog can hide neglected hard cases. Inspect the distribution of waiting times across groups.",
    check: {
      question: "New arrivals rise to 45 per day. Four tickets reopen. How many must close each day to keep a positive backlog constant?",
      answers: ["41", "49", "50"],
      correct: 1,
      explanation: "The combined inflow is 45 + 4 = 49. Matching that outflow stabilizes the backlog. Clearing it requires additional capacity or lower inflow.",
    },
    prompt: "Name a stock that keeps growing. Map two inflows, one outflow and a feedback loop. What delay might fool you into abandoning a useful change?",
    reading: [["Donella Meadows · Leverage points in a system (PDF)", "https://donellameadows.org/wp-content/userfiles/Leverage_Points.pdf"]],
    related: "habits",
  },
  {
    slug: "incentive-design",
    path: "systems",
    title: "Incentive design",
    question: "What will people do when you start paying for a number?",
    intro: "A help desk rewards each ticket closed. Within days, closure counts rise. Customers start writing back with the same problem. The team may be responding quite rationally to the rule.",
    concepts: [
      ["Separate the goal from the measure", "A principal, such as a service manager, wants an outcome. An agent, such as a support worker, chooses actions the manager cannot fully observe. A count of closures is an observable proxy for solving problems. The two can move apart."],
      ["Model the cheapest response", "List ways to improve the metric without improving the outcome. People can select easy cases, split tickets or close them too soon. Even honest workers have limited time. Rewarding a measurable task can draw effort away from a valuable, less visible one."],
      ["Test the proposed rule", "Combine a modest reward with independent samples of quality and a way to challenge mistakes. Compare similar assignments. Track work pushed onto other people and ask who bears risks outside their control."],
    ],
    example: ["Two ways to earn the bonus", "A flat ₹20 per closure pays ₹1,000 for 50 quick closures and ₹920 for 46 careful ones. If 15 quick cases and four careful cases return, the second approach leaves more customers with lasting fixes.", "Paying for cases still resolved after a week would reverse the comparison to 35 versus 42. Now ask what happens if workers can discourage people from reopening a case. Keep an independent contact channel and sample customer outcomes."],
    caution: "A longer checklist can become a new target to game. Consider reducing the size of a bonus when the work is hard to measure or outcomes depend heavily on luck.",
    check: {
      question: "Workers assigned the hardest cases receive the worst ratings. What should you examine first?",
      answers: ["How case mix affects ratings for comparable work.", "Whether hiding the ratings changes morale.", "Whether a larger bonus increases competition."],
      correct: 0,
      explanation: "A raw rating may reward assignment luck. Compare within difficulty levels and audit how difficulty is assigned before tying the measure to pay.",
    },
    prompt: "Choose one target you live with. What is the easiest way to meet it while hurting its purpose? Design a check and identify who could contest an error.",
    reading: [["Bengt Holmström · Pay for performance and beyond (PDF)", "https://www.nobelprize.org/uploads/2018/06/holmstrom-lecture-slides.pdf"]],
    related: "motivation",
  },
  {
    slug: "institutional-economics",
    path: "systems",
    title: "Institutional economics & design",
    question: "Who should write the rules for a shared resource?",
    intro: "A group of growers shares an irrigation canal. Upstream farms can take water first. Downstream farms contribute to repairs but sometimes receive very little. A fair schedule on paper is only the beginning.",
    concepts: [
      ["Read the rules in use", "Institutions include formal rights and informal norms that shape what people expect of one another. Compare the written allocation with actual access. Who can withdraw water, inspect the gate, change a rule or challenge a decision?"],
      ["Count the costs of cooperation", "A common-pool resource is costly to exclude people from, and one person’s use leaves less for others. Measuring withdrawals, negotiating turns and settling disputes all have transaction costs. A technically precise rule may cost too much to run."],
      ["Design for revision", "Elinor Ostrom’s work on enduring commons points to clear boundaries, participation in rulemaking, accountable monitoring, graduated responses to violations and accessible dispute resolution. Treat these as questions to investigate in context."],
    ],
    example: ["A turn at the gate", "Growers propose rotating time slots. Upstream and downstream representatives jointly record gate openings. A missed turn can be reported to an elected pair of reviewers. A first accidental overrun triggers a make-up slot, with stronger consequences for repeated misuse.", "During drought, equal time no longer delivers equal water. Compare flow at both ends, publish the results and agree on a review date. Give tenant farmers a voice even if landowners usually represent the plots."],
    caution: "Local participation can reproduce local power. Check who bears the monitoring costs and whether a person can challenge the monitor without risking access.",
    check: {
      question: "A monitor’s family receives extra turns. Which change directly addresses that conflict of interest?",
      answers: ["Ask the same monitor to write a stricter schedule.", "Raise every fine equally.", "Rotate monitors, publish allocations and allow independent appeals."],
      correct: 2,
      explanation: "Transparent records make the pattern visible. Rotation and an independent appeal reduce the ability of a single family to control both allocation and review.",
    },
    prompt: "Map a shared resource in your life. Who has rights, who pays to enforce them and who is missing from the decision? Propose a rule with a review date.",
    reading: [["Elinor Ostrom · Beyond markets and states (PDF)", "https://www.nobelprize.org/uploads/2018/06/ostrom_lecture.pdf"]],
    related: "leadership",
  },
];

export const syllabus = topics.map(({slug, title, path, question}) => ({
  slug, title, topic: path, question,
}));
export type Syllabus = typeof syllabus;
