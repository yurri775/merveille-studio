import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function requireAdmin(){
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)redirect("/admin/login?error=config");
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user||user.app_metadata.role!=="admin")redirect("/admin/login");
  return {supabase,user};
}
