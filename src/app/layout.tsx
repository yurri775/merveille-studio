import type { Metadata } from "next";
import { DM_Mono, Playfair_Display, Space_Grotesk } from "next/font/google";
import "./globals.css";

const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://merveille-studio-ashy.vercel.app"),
  title: { default: "merveille. — L’art des racines", template: "%s — merveille." },
  description: "Locks, entretien et coiffures créatives. Découvrez les inspirations de Merveille et demandez un rendez-vous en ligne.",
  robots: process.env.DEMO_MODE === "true" ? { index: false, follow: false } : undefined,
  openGraph: { title: "merveille. — L’art des racines", description: "Locks, entretien et coiffures créatives par Merveille.", siteName: "merveille.", locale: "fr_FR", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr" data-scroll-behavior="smooth"><body className={`${serif.variable} ${sans.variable} ${mono.variable}`}>{children}</body></html>;
}
