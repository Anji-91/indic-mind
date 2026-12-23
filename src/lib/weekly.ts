import type {Store} from "./pilot.ts";

const places = [
  ["Bengaluru",12.97,77.59], ["Singapore",1.35,103.82], ["London",51.51,-0.13],
  ["Guwahati",26.14,91.74], ["Tokyo",35.68,139.69], ["Kochi",9.93,76.27],
  ["Sydney",-33.87,151.21], ["Seattle",47.61,-122.33],
] as const;
const dayMs = 86400000;
const date = (time:number)=>new Date(time).toISOString().slice(0,10);

// Each round runs Monday to Sunday IST. Predict the next Monday's total in IST.
export function weekStart(today:string) {
  const ms = Date.parse(today);
  return date(ms - ((new Date(ms).getUTCDay()+6)%7)*dayMs);
}
export function challenge(week:string) {
  const start = Date.parse(week);
  const [city,latitude,longitude] = places[Math.floor(start / (7*dayMs)) % places.length];
  const target = date(start + 7*dayMs);
  const query = new URLSearchParams({
    latitude:String(latitude), longitude:String(longitude), start_date:target, end_date:target,
    timezone:"Asia/Kolkata", models:"era5", daily:"precipitation_sum",
  });
  return {
    week,city,target,ready:date(start+14*dayMs),latitude,longitude,
    source:"https://archive-api.open-meteo.com/v1/archive?"+query,
  };
}

export type Challenge = ReturnType<typeof challenge>;
export type Observation = (event:Challenge)=>Promise<number|null>;

export const observe:Observation = async event=>{
  const response = await fetch(event.source,{cache:"no-store",signal:AbortSignal.timeout(10000)});
  if(!response.ok) return null;
  const {daily,daily_units} = await response.json();
  if(daily?.time?.[0]!==event.target || daily_units?.precipitation_sum!=="mm")return null;
  return daily.precipitation_sum?.[0] ?? null;
};

// Claim at most one overdue result per visit across all instances. Retry missing
// archive values after six hours. Never turn a missing observation into a "no".
export async function settle(store:Store, now:number, today:string, read:Observation) {
  const {query} = store;
  const oldest = date(Date.parse(today)-14*dayMs);
  const [pending] = await query(`SELECT DISTINCT f.week FROM im_forecasts f
    LEFT JOIN im_weather w ON w.week=f.week
    WHERE f.week<=? AND w.mm IS NULL AND (w.retry IS NULL OR w.retry<=?)
    ORDER BY f.week LIMIT 1`,[oldest,new Date(now).toISOString()]);
  if(!pending)return;
  const event = challenge(String(pending.week));
  const claimed = await query(`INSERT INTO im_weather(week,retry) VALUES(?,?)
    ON CONFLICT(week) DO UPDATE SET retry=excluded.retry
    WHERE im_weather.mm IS NULL AND im_weather.retry<=? RETURNING week`,
    [event.week,new Date(now+6*3600000).toISOString(),new Date(now).toISOString()]);
  if(!claimed.length)return;
  let amount;
  try {amount=await read(event)} catch {return}
  if(typeof amount==="number" && Number.isFinite(amount) && amount>=0)
    await query("UPDATE im_weather SET mm=? WHERE week=? AND mm IS NULL",[String(amount),event.week]);
}
