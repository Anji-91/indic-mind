export async function send<T=unknown>(data:object,admin?:string):Promise<T>{
  const result=await fetch("/api/community/",{
    method:"POST",headers:{"Content-Type":"application/json",...(admin?{Authorization:"Bearer "+admin}:{})},
    credentials:admin?"omit":"same-origin",referrerPolicy:"strict-origin",cache:"no-store",
    signal:AbortSignal.timeout(18000),body:JSON.stringify(data),
  });
  const payload=await result.json().catch(()=>null);
  if(!result.ok||!payload)throw Error(payload?.error??"Unable to reach the community. Please try again.");
  return payload;
}
export function dateLabel(day:string) {
  return new Date(day).toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
}
export const message=(error:unknown)=>error instanceof Error?error.message:"Please try again.";
