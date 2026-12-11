import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots{return process.env.DEMO_MODE==="true"?{rules:{userAgent:"*",disallow:"/"}}:{rules:{userAgent:"*",allow:"/"},sitemap:`${process.env.NEXT_PUBLIC_APP_URL}/sitemap.xml`}}
