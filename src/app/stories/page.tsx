import "../social.css";
import {Stories} from "./stories";
import "../community/community.css";
export const metadata={title:"What happened next? | Indic Mind",description:"Follow decisions shared by the community and compare your prediction with the author’s update after 30 or 90 days."};
export default function StoriesPage(){
  return <main className="im social">
    <div className="im-label">Community stories · 30 or 90 days</div>
    <h1>What happened <em>next?</em></h1>
    <p>Predict how a real decision will turn out. Come back here to compare your guess with the author’s update.</p>
    <Stories/>
  </main>
}
