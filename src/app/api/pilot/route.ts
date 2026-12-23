import {openStore,pilot} from "@/lib/pilot";

export const runtime="nodejs";
let connection:ReturnType<typeof openStore>|undefined;
function store(){
    const file=process.env.VERCEL?undefined:process.env.PILOT_SQLITE_FILE;
    return connection??=openStore(process.env.DATABASE_URL,file).catch(err=>{
      connection=undefined;
      throw err;
    });
}
const handle=pilot({secret:process.env.PILOT_SECRET??"",admin:process.env.PILOT_ADMIN_KEY??"",store});

// This public read sends no visitor ID and never returns dashboard data.
export async function GET(){
  try{
    const [row]=await (await store()).query("SELECT value FROM im_config WHERE setting='channel'");
    return Response.json({channel:row?.value??""},{headers:{"Cache-Control":"public, max-age=60"}});
  }catch{return Response.json({channel:""},{status:503})}
}

export function POST(req:Request){
  const ip=process.env.VERCEL?req.headers.get("x-real-ip"):null;
  return handle(req,ip??"local");
}
