import type { Metadata } from "next";
import { DM_Mono, Playfair_Display, Space_Grotesk } from "next/font/google";
import "./globals.css";

const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "merveille. — L’art des racines", template: "%s — merveille." },
  description: "Locks & Creative Studio. Des racines. Du caractère. De la créativité.",
  robots: process.env.DEMO_MODE === "true" ? { index: false, follow: false } : undefined,
  openGraph: { title: "merveille. — L’art des racines", description: "Locks & Creative Studio", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr" data-scroll-behavior="smooth"><body className={`${serif.variable} ${sans.variable} ${mono.variable}`}>{children}</body></html>;
}
