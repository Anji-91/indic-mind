// Only the on-demand search index uses these common ways readers describe a goal.
export const storyTerms: Record<string, string> = {
  "late-night": "procrastination procrastinating procrastinate putting things off start studying get distracted phone focus",
  "the-offer": "salary job offer startup pay cut career change join a friend",
  "the-leaderboard": "unfair ranking leaderboard incentives teamwork recognition credit",
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

export function searchReadings(rows: string[][], input: string) {
  const phrase = normalize(input);
  if (!phrase) return [];
  const words = phrase.split(" ").filter(word =>
    !/^(a|an|the|how|what|why|can|do|does|i|my|is|am|to|of|in|on|stop|keep|should|me|about)$/.test(word));
  const matches: string[][] = [];
  const exact: string[][] = [];
  for (const row of rows) {
    const title = normalize(row[0]);
    const content = normalize(row.join(" "));
    if (title.includes(phrase)) exact.push(row);
    else if (content.includes(phrase) || (words.length && words.every(word => content.includes(word)))) matches.push(row);
  }
  return exact.concat(matches);
}
