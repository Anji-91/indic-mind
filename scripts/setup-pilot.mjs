import {randomBytes} from "node:crypto";
import {writeFileSync,existsSync} from "node:fs";
const key=()=>randomBytes(32).toString("hex");
if(existsSync(".env.local")){
  console.log("Kept existing .env.local. See .env.example for pilot settings.");
}else{
  writeFileSync(".env.local",[
    "PILOT_ADMIN_KEY="+key(),"PILOT_SECRET="+key(),
    "PILOT_SQLITE_FILE=.pilot.sqlite",""
  ].join("\n"),{flag:"wx",mode:0o600});
  console.log("Local settings created. Use PILOT_ADMIN_KEY from .env.local at /owner/.");
}
