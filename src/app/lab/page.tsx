import { StoryCards } from "./cards";
import { PersonalDecision } from "./journal";
import "../home.css";
import "./lab.css";

export const metadata = {
  title: "Decision lab | Indic Mind",
  description: "Explore three fictional decisions or work through a choice of your own in a private worksheet."
};

export default function Lab() {
  return <main className="im im-wrap lab lab-index">
    <div className="im-label"><span/>Decision lab</div>
    <h1>Try a decision <em>before it counts.</em></h1>
    <p>Pick a story, follow your first instinct and see what a new fact changes. These fictional cases are free to try without an account.</p>
    <a className="lab-link" href="#my-decision">I have a decision of my own ↓</a>
    <StoryCards/>
    <PersonalDecision/>
  </main>;
}
