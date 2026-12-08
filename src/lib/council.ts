import { questions, type Question } from "@/data/indic-mind-starter";

export function findQuestion(input: string): Question | null {
  const needle = input.toLowerCase().trim();
  if (!needle) return null;
  return questions.find((question) => `${question.question} ${question.note} ${question.tags.join(" ")}`.toLowerCase().includes(needle)) ?? null;
}

export function retrieveQuestions(input: string): Question[] {
  const needle = input.toLowerCase().trim();
  if (!needle) return questions;
  return questions.filter((question) => `${question.question} ${question.note} ${question.tags.join(" ")}`.toLowerCase().includes(needle));
}
