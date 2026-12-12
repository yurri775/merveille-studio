export function getSiteUrl() {
  const fallback = process.env.NODE_ENV === "production"
    ? "https://merveille-studio-ashy.vercel.app"
    : "http://localhost:3000";
  return (process.env.NEXT_PUBLIC_APP_URL || fallback).replace(/\/$/, "");
}
