import type {Pack} from "@/lib/packs";
import type {LanguageTools} from "../language";
import {rehearsals} from "@/data/rehearsals";

const prompts={
  client:[
    ["What evidence would justify a firm commitment?","पक्का वादा करने के लिए क्या सबूत चाहिए?","Pakka commitment dene ke liye kya proof chahiye?"],
    ["Your lead wants to announce 98% completion. Two branches haven’t reported. What do you send?","प्रमुख 98% काम पूरा घोषित करना चाहते हैं। दो शाखाओं की रिपोर्ट बाकी है। क्या लिखेंगे?","Lead 98% completion announce karna chahta hai. Do branches ki report baaki hai. Kya likhenge?"]
  ],
  voice:[
    ["Who needs to hear the correction, and by when?","सही बात किसे और कब तक पता चलनी चाहिए?","Correction kisko aur kab tak milna chahiye?"],
    ["A senior presents a junior’s idea as their own. You have one sentence before the meeting ends.","वरिष्ठ ने कनिष्ठ का सुझाव अपना बताया। बैठक खत्म होने से पहले एक वाक्य बोलिए।","Senior ne junior ka idea apna bataya. Meeting khatam hone se pehle ek line boliye."]
  ],
  career:[
    ["Which commitment is yours to make? Who needs an update?","वादा करने का अधिकार किसका है? किसे बताना ज़रूरी है?","Commitment kaun kar sakta hai? Kisko update chahiye?"],
    ["Your friend has accepted an unpaid internship on your behalf. You need a stipend. Reply.","दोस्त ने आपकी ओर से बिना वेतन की इंटर्नशिप स्वीकार कर ली। आपको भत्ता चाहिए। जवाब दें।","Friend ne aapki taraf se unpaid internship accept kar li. Aapko stipend chahiye. Reply dein."]
  ],
  fair:[
    ["Would you announce this rule before seeing the names?","क्या नाम देखने से पहले यही नियम बताएँगे?","Naam dekhne se pehle bhi yahi rule batayenge?"],
    ["A good friend missed auditions because a bus broke down. Explain a rule you could apply to everyone.","बस खराब होने से दोस्त का ऑडिशन छूट गया। ऐसा नियम बताएँ जो सभी पर लागू हो।","Bus kharab hone se dost ka audition miss hua. Aisa rule batayein jo sab par apply ho."]
  ],
  listen:[
    ["What did you assume the other person needed? How could you check?","आपने उनकी किस ज़रूरत का अनुमान लगाया? पुष्टि कैसे करेंगे?","Aapne unki kaunsi need assume ki? Check kaise karenge?"],
    ["A teammate says, “I can’t face another interview.” What do you ask before offering help?","साथी ने कहा, “अब एक और इंटरव्यू नहीं दे सकता।” मदद से पहले क्या पूछेंगे?","Teammate kehta hai, “Ek aur interview nahi de sakta.” Help se pehle kya poochhenge?"]
  ]
} as const;

type Case={title:string;scene:string;twist:string;choices:string[]};
export default function SessionGuide({pack,language,cases}:{pack:Pack;language:LanguageTools;cases:Case[]}){
  const {t,lang,htmlLang}=language;
  const [question,transfer]=prompts[pack.id];
  const lines=rehearsals[pack.cases[0]][lang];
  const steps=[
    ["0–2",t("Send the private link. Read the first case. Choose silently.","निजी लिंक भेजें। पहला मामला पढ़ें। चुपचाप विकल्प चुनें।","Private link bhejein. Pehla case padhein. Chupchaap choose karein.")],
    ["2–4",t("Read the new fact and choose again. Submission is optional. Refresh after five responses to compare totals.","नई बात पढ़कर फिर चुनें। भेजना वैकल्पिक है। पाँच जवाबों के बाद कुल देखने के लिए रीफ़्रेश करें।","Nayi baat padhkar phir choose karein. Submit karna optional hai. Paanch responses ke baad totals refresh karein.")],
    ["4–7",t("In pairs, try an opening line. Your partner pushes back. Reply, then swap roles.","जोड़ी में शुरुआत करें। साथी आपत्ति जताए। जवाब दें, फिर भूमिकाएँ बदलें।","Pairs mein opening line bolein. Partner objection uthaye. Reply dein, phir roles badlein.")+" “"+lines[3]+"”"],
    ["7–10",t(question[0],question[1],question[2])+" "+t("Invite two volunteers. Discuss the reasoning without guessing anyone’s vote.","दो लोगों को बोलने दें। किसी के वोट का अनुमान लगाए बिना कारण पर चर्चा करें।","Do volunteers se poochhein. Votes guess kiye bina reasons discuss karein.")]
  ];
  return <article className="session-guide" lang={htmlLang}>
    <h2>Indic Mind · {t(pack.name[0],pack.name[1],pack.name[2])}</h2>
    {cases.map((item,i)=><div key={item.title}>
      <h3>{i?t("After 48 hours","48 घंटे बाद","48 hours baad"):t("Today","आज","Aaj")} · {item.title}</h3>
      <p>{item.scene}</p>
      <p>{item.choices.join(" / ")}</p>
      <p><b>{t("Reveal","फिर बताएँ","Phir batayein")} · </b>{item.twist}</p>
    </div>)}
    <h3>{t("Ten-minute plan","दस मिनट की योजना","Das minute ka plan")}</h3>
    {steps.map(([time,step])=><p key={time}><b>{time} min</b> · {step}</p>)}
    <p><b>{t("Example","उदाहरण","Example")} · </b>{lines[2]}</p>
    <p><b>{t("Follow up","फिर पूछें","Follow up")} · </b>{t("Resend the same link in 48 hours. Repeat with the second case.","48 घंटे बाद वही लिंक भेजें और दूसरे मामले पर चर्चा करें।","48 hours baad wahi link bhejein. Doosra case repeat karein.")}</p>
    <h3>{t("Day seven · Ask outside the room","सातवाँ दिन · समूह लिंक के बिना","Day seven · Link ke bina")}</h3>
    <p>{t(transfer[0],transfer[1],transfer[2])}</p>
    <p>{t("Listen for a fact, a concern and a specific next step.","तथ्य, चिंता और अगला ठोस कदम पहचानें।","Fact, concern aur agla clear step sunein.")}</p>
    <button className="im-btn outline" onClick={()=>window.print()}>{t("Print guide","प्रिंट करें","Print guide")}</button>
  </article>
}
