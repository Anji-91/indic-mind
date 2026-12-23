// Run with node scripts/check-https.mjs. Times are milliseconds from this
// network only. HEAD requests measure response headers, not page rendering.
import {connect} from "node:http2";
import {once} from "node:events";
import assert from "node:assert/strict";

async function probe(){
  const start=performance.now();
  const elapsed=()=>Math.round(performance.now()-start);
  const session=connect("https://indic-mind.vercel.app");
  const deadline=setTimeout(()=>session.destroy(new Error("Connection timed out")),60000);
  session.on("error",error=>console.error(error.message));
  try{
    let dns=0,connected=0;
    session.socket.once("lookup",()=>{dns=elapsed()});
    session.socket.once("connect",()=>{connected=elapsed()});
    await once(session,"connect");
    console.log({dns,tcp:connected-dns,tls:elapsed()-connected,protocol:session.alpnProtocol});
    for(const path of ["/dilemma/","/","/daily/","/wisdom/credit/","/owner/","/reflect/","/council/","/dilemma/"]){
      const before=elapsed();
      const stream=session.request({":method":"HEAD",":path":path});
      stream.resume();
      const [headers]=await once(stream,"response");
      const cache=headers["cache-control"]??"";
      console.log(path,headers[":status"],elapsed()-before+"ms",headers["x-vercel-cache"],cache);
      assert.equal(headers[":status"],200);
      const expected=!["/owner/","/reflect/","/council/"].includes(path);
      if(/\bmax-age=600\b/.test(cache)!==expected){
        console.error("Unexpected browser caching on",path);
        process.exitCode=1;
      }
    }
  }finally{
    clearTimeout(deadline);
    session.destroy();
  }
}
await probe();
