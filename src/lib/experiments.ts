export function hallGain(chance: number) {
  return 180 * chance - 6000;
}

export function parcelFlags(prior: number, falseAlarm: number) {
  const late = 8 * prior;
  const onTime = (100 - prior) * falseAlarm / 10;
  return {late, onTime, posterior: late / (late + onTime)};
}

export function brier(chance: number, outcome: 0 | 1) {
  return (chance / 100 - outcome) ** 2;
}

export function cafePayoffs(cost: number) {
  return [
    [[6,6],[2,8-cost]],
    [[8-cost,2],[4-cost,4-cost]],
  ];
}

export function backlog(closures: number, reopens: number) {
  const change = 40 + reopens - closures;
  return {change, afterWeek: Math.max(0,120 + 7*change)};
}
