import type { MetadataRoute } from "next";

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://merveille-studio-ashy.vercel.app").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "studio", "inspirations", "portfolio", "prestations", "reservation", "contact"].map((path) => ({
    url: `${siteUrl}/${path}`,
    lastModified: new Date(),
  }));
}
