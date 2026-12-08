import pack from "../../public/knowledge/indic-mind-starter.json";
import decisions from "./technology-decisions.json";

export type SourceRecord = {
  sourceId: string;
  tradition: string;
  author: string;
  title: string;
  edition: string;
  language: string;
  license: string;
  redistribution: "Reference only" | "Public domain text" | "Pending review";
  attribution: string;
  note: string;
  usedFor: string[];
};

const practitionerSources = pack.sources.flatMap((source): SourceRecord[] => {
  const topics = decisions.filter(item => pack.claims.some(claim =>
    claim.claim_id === item.claimId && claim.source_ids.includes(source.source_id)));
  if (!topics.length) return [];
  return [{
    sourceId: source.source_id, title: source.title, author: source.author, tradition: "Technology",
    edition: source.edition, language: source.original_language, license: source.license,
    redistribution: "Reference only", attribution: source.attribution, note: source.location,
    usedFor: [...new Set(topics.flatMap(item => [item.person, item.label]))],
  }];
});

export const sourceRecords: SourceRecord[] = [
  ...practitionerSources,
  { sourceId: "source.gita.2.47", tradition: "Bhagavad Gītā", author: "Kṛṣṇa–Arjuna dialogue", title: "Bhagavad Gītā", edition: "Chapter 2, verse 47 · edition record pending", language: "Sanskrit / English", license: "Translation license must be confirmed", redistribution: "Public domain text", attribution: "Edition and translator must be named before promotion.", note: "Used as a source address for the relationship between action and attachment to results.", usedFor: ["purpose", "action", "duty"] },
  { sourceId: "source.sn.22.59", tradition: "Buddhist thought", author: "Early Buddhist discourses", title: "Saṃyutta Nikāya", edition: "Khandha-saṃyutta 22.59 · translation record", language: "Pāli / English", license: "Reference-only source until translation license is verified", redistribution: "Reference only", attribution: "Do not publish translated text until permission is confirmed.", note: "Used to frame identity as changing experience rather than fixed possession.", usedFor: ["fear", "identity", "change"] },
  { sourceId: "source.yoga.2.3", tradition: "Yoga philosophy", author: "Patañjali", title: "Yoga Sūtra", edition: "Book 2, aphorism 3 · edition record pending", language: "Sanskrit / English", license: "Edition and translation review required", redistribution: "Pending review", attribution: "Historical attribution and translation must be reviewed by an editor.", note: "Used as a candidate source for the classical list of mental afflictions.", usedFor: ["fear", "practice", "attention"] },
  { sourceId: "source.brihad.1.4.2", tradition: "Vedānta", author: "Upaniṣadic tradition", title: "Bṛhadāraṇyaka Upaniṣad", edition: "1.4.2 and 3.4 · public-domain translation record", language: "Sanskrit / English", license: "Public-domain translation candidate", redistribution: "Public domain text", attribution: "Translator and edition must remain attached to every quotation.", note: "Used as primary-text evidence for inquiry into fear, self and witnessing.", usedFor: ["fear", "self", "consciousness"] },
  { sourceId: "source.tattvartha.7.1", tradition: "Jain philosophy", author: "Umāsvāti / Umāsvāmin attribution", title: "Tattvārtha Sūtra", edition: "Book 7, aphorism 1 · source record pending", language: "Sanskrit / English", license: "Translation license must be confirmed", redistribution: "Pending review", attribution: "Attribution uncertainty and edition selection remain open.", note: "Used as a candidate source for examining action through harm, attachment and restraint.", usedFor: ["ethics", "work", "harm"] },
  { sourceId: "source.ambedkar.1936", tradition: "Ambedkarite thought", author: "B. R. Ambedkar", title: "Annihilation of Caste", edition: "1936 edition record", language: "English", license: "Copyright and redistribution status require confirmation", redistribution: "Reference only", attribution: "Quote only after confirming the permitted edition and license.", note: "Used as modern political-philosophical evidence concerning liberty, equality and fraternity.", usedFor: ["purpose", "justice", "dignity"] },
  { sourceId: "source.mn.58", tradition: "Buddhist thought", author: "Early Buddhist discourses", title: "To Prince Abhaya", edition: "Majjhima Nikāya 58 · Dhammatalks.org", language: "Pāli / English", license: "Reference only", redistribution: "Reference only", attribution: "Ṭhānissaro Bhikkhu, To Prince Abhaya (MN 58).", note: "The Council links to the translation and offers an editorial reading of the timing and benefit of speech.", usedFor: ["honesty", "speech", "conflict"] }
];
