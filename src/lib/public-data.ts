import { createClient } from "@/lib/supabase/server";
import { services as demoServices } from "./data";

export async function getServices(){
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)return demoServices;
  const {data,error}=await (await createClient()).from("services").select("id,name,description,duration_minutes,price_cents,image_url").eq("active",true).order("sort_order");
  if(error||!data?.length)return demoServices;
  return data.map((item)=>({id:item.id,name:item.name,description:item.description,duration:item.duration_minutes,price:item.price_cents/100,image:item.image_url||demoServices.find((s)=>s.id===item.id)?.image||demoServices[0].image}));
}
export async function getPortfolio(){
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)return [];
  const {data,error}=await (await createClient()).from("portfolio_items").select("id,title,category,image_url,artist_credit").eq("published",true).order("sort_order");
  if(error||!data?.length)return [];
  return data.map((item,index)=>({id:String(index+1).padStart(2,"0"),title:item.title,category:item.category,image:item.image_url,artistCredit:item.artist_credit}));
}
