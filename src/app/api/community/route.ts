import { community } from "@/lib/community";
import { openStore } from "@/lib/pilot";

export const runtime="nodejs";
let connection:ReturnType<typeof openStore>|undefined;
const handle=community({
  secret:process.env.PILOT_SECRET??"",
  admin:process.env.PILOT_ADMIN_KEY??"",
  store(){
    const file=process.env.VERCEL?undefined:process.env.PILOT_SQLITE_FILE;
    return connection??=openStore(process.env.DATABASE_URL,file).catch(error=>{connection=undefined;throw error});
  }
});

export function POST(request:Request){
  return handle(request,process.env.VERCEL?request.headers.get("x-real-ip")??"unknown":"local");
}
