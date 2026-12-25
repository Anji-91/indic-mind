export const packs=[
  {id:"client",cases:["deadline","expert"],name:["Client promises","ग्राहक से वादा","Client se vaada"]},
  {id:"voice",cases:["credit","mistake"],name:["Speaking up","अपनी बात रखना","Apni baat rakhna"]},
  {id:"career",cases:["dream","parents"],name:["Career pressure","करियर का दबाव","Career pressure"]},
  {id:"fair",cases:["scholarship","exception"],name:["Fair selection","निष्पक्ष चयन","Fair selection"]},
  {id:"listen",cases:["advice","multitask"],name:["Listening well","ध्यान से सुनना","Dhyaan se sunna"]}
] as const;
export type Pack=typeof packs[number];
export const practicePack=(slug:string)=>packs.find(p=>p.cases.some(s=>s===slug));
