import type { Metadata } from "next";
import { Header } from "./guide";
import "./globals.css";
import "./indic.css";
import "./pilot.css";
import {Pilot} from "./pilot";

export const metadata: Metadata = {
  title: "Indic Mind | Practise everyday decisions",
  description: "Practise difficult conversations in English, Hindi or Hinglish. Play a daily dilemma, explore Indian philosophy or host a private group challenge."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <Header/>
    <Pilot>{children}</Pilot>
    <footer className="im-foot im-wrap">
      <a href="/">Indic Mind</a><a href="/profile/">My patterns</a><a href="/stories/">Community stories</a><a href="/groups/">Group challenges</a><a href="/challenge/">Friend challenge</a><a href="/philosophers/">Philosophers</a><a href="/council/">Council</a><a href="/learn/">Learn</a><a href="/paths/">Philosophy paths</a><a href="/daily/">Daily wisdom</a><a href="/workbook/">Workbook</a><a href="/questions/">Questions</a><a href="/life/">Life explorer</a>
      <a href="/lab/">Decision lab</a><a href="/library/">Library</a><a href="/explore/">Thought graph</a><a href="/dilemma/">Daily Dilemma</a><a href="/arena/">Arena</a><a href="/questions/#method">Method</a>
      <small className="review-note">Public beta · Readings are under editorial review. Please use feedback to flag a correction.</small>
    </footer>
  </body></html>;
}
