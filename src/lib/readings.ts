import editions from "../data/passages.json" with { type: "json" };
import decisions from "../data/technology-decisions.json" with { type: "json" };

import pack from "../../public/knowledge/indic-mind-starter.json" with { type: "json" };

function claimText(id: string) {
  const claim = pack.claims.find(item => item.claim_id === id);
  if (!claim) throw new Error("Missing Council claim " + id);
  return claim.text;
}

export type Reading = {
  citation: string;
  text: string;
  credit: string;
  url: string;
  kind: "Translation" | "Editorial reading";
};

const passages: Reading[] = editions.flatMap(book => book.passages.map(passage => ({
  citation: book.title + " " + passage.address,
  text: passage.text,
  credit: "Translated by " + book.translator,
  url: book.url,
  kind: "Translation",
})));

const readings: Reading[] = [...passages, {
  citation: "Bhagavad Gītā 2.47",
  text: claimText("claim.gita.action"),
  credit: "Indic Mind · reading of the Kṛṣṇa–Arjuna dialogue",
  url: "https://heritage.iitk.ac.in/SBG/2.47?script=ro",
  kind: "Editorial reading",
}, {
  citation: "Annihilation of Caste §4",
  text: claimText("claim.ambedkar.choice"),
  credit: "Indic Mind · reading of B. R. Ambedkar",
  url: "https://ccnmtl.columbia.edu/projects/mmt/ambedkar/web/section_4.html",
  kind: "Editorial reading",
}, {
  citation: "Majjhima Nikāya 58",
  text: claimText("claim.speech.timing"),
  credit: "Indic Mind · reading of To Prince Abhaya",
  url: "https://www.dhammatalks.org/suttas/MN/MN58.html",
  kind: "Editorial reading",
}, ...decisions.map((item): Reading => ({
  citation: item.citation, text: claimText(item.claimId), credit: item.credit,
  url: item.url, kind: "Editorial reading",
}))];

export const passageCount = passages.length;

// These routes into the texts and the questions they pose are editorial.
// Unanticipated vocabulary can still retrieve any passage in either edition.
export const angles = [
  { label: "Effort and reward", cues: ["at work", "my work", "meaningful work", "promotion", "exam", "exams", "grades", "salary", "job", "career", "pressure", "success", "results", "purpose", "recognition", "fail", "failed", "study", "burnout", "took credit"],
    references: ["Bhagavad Gītā 2.47", "Dhammapada 81"],
    guide: "The Gītā asks what you can do while the outcome is uncertain. The Dhammapada asks how much the praise or blame that follows can move you.",
    prompt: "If nobody praised either choice, which part of the work would still matter to you?" },
  { label: "Speaking up", cues: ["speak up", "speaking up", "tell the truth", "tell them", "lie", "lied", "honest", "honesty", "argument", "confront", "angry", "anger", "resent", "apologize", "apologise", "took credit", "stay quiet"],
    references: ["Majjhima Nikāya 58", "Dhammapada 223"],
    guide: "The Abhaya dialogue considers the person who will hear your words. The Dhammapada asks what anger might do to the person speaking.",
    prompt: "What could you truthfully say, who would benefit from hearing it, and when could they hear it?" },
  { label: "Choice and power", cues: ["caste", "unfair", "fairness", "justice", "hierarchy", "discrimination", "inequality", "excluded", "family expects", "parents want", "forced", "dignity"],
    references: ["Annihilation of Caste §4", "Bhagavad Gītā 2.47"],
    guide: "Ambedkar is writing specifically about caste and occupational freedom. Alongside the Gītā’s account of action, his question is who actually gets to act.",
    prompt: "Who has the power to choose here? What might become possible if one of the rules changed?" },
  { label: "Fear and change", cues: ["anxious", "afraid", "fear", "scared", "worried", "worry", "grief", "grieving", "bereavement", "passed away", "miss my dad", "miss my mother", "loss", "uncertain", "identity", "change", "changing", "same person"],
    references: ["Dhammapada 277", "Yoga Sūtras 2.9"],
    guide: "The Dhammapada draws attention to impermanence. Patañjali examines the pull to hold on to life. You can ask which part of your situation each passage illuminates.",
    prompt: "What has already changed, and what are you afraid might change next?" },
  { label: "Comparison and envy", cues: ["compare", "comparison", "comparing", "jealous", "jealousy", "envy", "envious", "falling behind", "social media", "better than me"],
    references: ["Yoga Sūtras 1.33", "Dhammapada 50"],
    guide: "One passage invites you to take pleasure in another person’s happiness. The other asks where your own conduct needs attention.",
    prompt: "What do you admire in the other person? Which part would you actually want in your own day?" },
  { label: "Friendship and belonging", cues: ["lonely", "loneliness", "friendship", "companionship", "isolated", "left out", "no friends", "make friends", "fit in", "breakup", "break up", "relationship"],
    references: ["Dhammapada 328", "Yoga Sūtras 1.33"],
    guide: "The Dhammapada describes the qualities of a good companion. The Yoga passage invites you to consider how you respond to another person’s happiness or sorrow.",
    prompt: "Who helps you feel able to be yourself? What is one way you could reach out to them?" },
  { label: "Attention and habits", cues: ["focus", "distracted", "scrolling", "procrastinate", "procrastinating", "procrastination", "putting it off", "put things off", "habits", "discipline", "attention", "concentrate", "routine", "practice"],
    references: ["Yoga Sūtras 1.14", "Dhammapada 282"],
    guide: "Johnston’s translation stresses how long a practice takes to settle. Müller’s verse asks which habits help knowledge grow.",
    prompt: "When does your attention usually slip? What small change could you test at that moment?" },
  ...decisions.map(item => ({
    label: item.label, cues: item.cues, references: [item.citation, item.companion],
    guide: item.guide, prompt: item.prompt,
  })),
];

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const stop = new Set(("a an and are as at be been being but by can could did do does doing for from had has have he her here him his how i if in into is it its just like me more most much my of on one only or other our out over really she should so some still t than that the their them then there these they thing things think this those through to too up very was we were what when where which who why will with without would you your feel feeling feels get getting about want am s m don doesn know something someone people make any every all way life need help should keeps keep having").split(" "));

function terms(text: string) {
  return new Set(normalize(text).split(" ").filter(word => word.length > 2 && !stop.has(word)));
}

const index = readings.map(reading => ({ reading, words: terms(reading.text), citation: normalize(reading.citation) }));
const frequency = new Map<string, number>();
for (const { words } of index) {
  for (const word of words) frequency.set(word, (frequency.get(word) ?? 0) + 1);
}

export function searchReadings(input: string, chosenLabel?: string) {
  const query = normalize(input);
  const words = terms(input);
  const bounded = " " + query + " ";
  const matchedAngles = angles.map(angle => {
    const decision = decisions.find(item => item.label === angle.label);
    const topic = angle.cues.filter(cue => bounded.includes(" " + cue + " "))
      .reduce((total, cue) => total + cue.split(" ").length, 0);
    const named = decision && bounded.includes(" " + normalize(decision.person) + " ");
    // A name alone opens the person's introductory reading. A specific topic takes precedence.
    const intro = decision && decision === decisions.find(item => item.person === decision.person);
    const weight = topic + (named && (topic || intro) ? 1 : 0);
    return { angle, weight };
  }).filter(item => item.weight > 0).sort((a, b) => b.weight - a.weight);
  const chosen = angles.find(angle => angle.label === chosenLabel);
  const active = chosen ? [chosen] : matchedAngles.slice(0, 2).map(item => item.angle);
  const preferred = new Set(active.flatMap(angle => angle.references));
  const ranked = index.map(({ reading, words: document, citation }) => {
    let score = 0;
    for (const word of words) {
      if (document.has(word)) score += Math.log(1 + readings.length / frequency.get(word)!);
    }
    return { reading, score: score / (1 + Math.log(1 + document.size) / 5),
      exact: query === citation, preferred: preferred.has(reading.citation) };
  }).filter(hit => hit.exact || hit.preferred || hit.score >= 2.8)
    .sort((a, b) => Number(b.exact) - Number(a.exact) || Number(b.preferred) - Number(a.preferred) || b.score - a.score);
  // For a mixed concern, give both angles a place in the first pair.
  const exact = ranked.filter(hit => hit.exact).map(hit => hit.reading);
  const guided = [0, 1].flatMap(slot => active.map(angle => readings.find(reading => reading.citation === angle.references[slot])!));
  const results = [...new Set([...exact, ...guided, ...ranked.map(hit => hit.reading)])];
  return { results, angles: active };
}
