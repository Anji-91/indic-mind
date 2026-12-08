import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Indic Mind — a place to think with many minds", description: "A local-first philosophical intelligence platform for comparing ideas, evidence and assumptions." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
