import {openStore,pilot} from "@/lib/pilot";

export const runtime="nodejs";
let connection:ReturnType<typeof openStore>|undefined;
const handle=pilot({
  secret:process.env.PILOT_SECRET??"",
  admin:process.env.PILOT_ADMIN_KEY??"",
  store(){
    const file=process.env.VERCEL?undefined:process.env.PILOT_SQLITE_FILE;
    return connection??=openStore(process.env.DATABASE_URL,file).catch(err=>{
      connection=undefined;
      throw err;
    });
  }
});

export function POST(req:Request){
  const ip=process.env.VERCEL?req.headers.get("x-real-ip"):null;
  return handle(req,ip??"local");
}
