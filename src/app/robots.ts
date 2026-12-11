import type { MetadataRoute } from "next";

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://merveille-studio-ashy.vercel.app").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  if (process.env.DEMO_MODE === "true") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
