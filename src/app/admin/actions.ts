"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin";
import { sendBookingNotifications, type BookingNoticeEvent } from "@/lib/booking-notifications";

export async function login(form:FormData){
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)redirect("/admin/login?error=config");
  const email=String(form.get("email")||"");const password=String(form.get("password")||"");
  const supabase=await createClient();
  const {error}=await supabase.auth.signInWithPassword({email,password});
  if(error)redirect("/admin/login?error=1");
  const {data:{user}}=await supabase.auth.getUser();
  if(user?.app_metadata.role!=="admin"){await supabase.auth.signOut();redirect("/admin/login?error=role");}
  redirect("/admin");
}
export async function logout(){const supabase=await createClient();await supabase.auth.signOut();redirect("/");}

export async function saveService(form:FormData){
  const {supabase}=await requireAdmin();
  const schema=z.object({id:z.string().regex(/^[a-z0-9-]+$/),name:z.string().min(2).max(80),description:z.string().max(500),duration:z.coerce.number().int().min(15).max(480),price:z.coerce.number().min(0).max(1000),active:z.string().optional()});
  const parsed=schema.safeParse(Object.fromEntries(form));if(!parsed.success)redirect("/admin/services?error=validation");
  const d=parsed.data;const {error}=await supabase.from("services").upsert({id:d.id,name:d.name,description:d.description,duration_minutes:d.duration,price_cents:Math.round(d.price*100),active:d.active==="on",updated_at:new Date().toISOString()},{onConflict:"id"});
  redirect(error?"/admin/services?error=save":"/admin/services?saved=1");
}
export async function updateBookingStatus(form:FormData){
  const {supabase}=await requireAdmin();const id=String(form.get("id"));const status=String(form.get("status"));
  if(!z.string().uuid().safeParse(id).success||!z.enum(["confirmed","declined","cancelled","completed"]).safeParse(status).success)redirect("/admin/bookings?error=validation");
  const {data:booking}=await supabase.from("bookings").select("id,status,customer_name,customer_email,customer_phone,customer_sms_consent,service_id,starts_at").eq("id",id).single();
  const transitions:Record<string,string[]>={pending:["confirmed","declined","cancelled"],confirmed:["cancelled","completed"]};
  if(!booking||!transitions[booking.status]?.includes(status))redirect("/admin/bookings?error=transition");
  const {error}=await supabase.from("bookings").update({status,updated_at:new Date().toISOString()}).eq("id",id).eq("status",booking.status);
  if(error)redirect("/admin/bookings?error=save");
  if(status!=="completed"){
    const {data:service}=await supabase.from("services").select("name").eq("id",booking.service_id).maybeSingle();
    const event=status as BookingNoticeEvent;
    await sendBookingNotifications({event,name:booking.customer_name,email:booking.customer_email,phone:booking.customer_phone,smsConsent:booking.customer_sms_consent,service:service?.name||booking.service_id,startsAt:booking.starts_at,manageUrl:""});
  }
  redirect("/admin/bookings?saved=1");
}
export async function addAvailability(form:FormData){
 const {supabase}=await requireAdmin();const weekday=Number(form.get("weekday"));const opens_at=String(form.get("opens_at"));const closes_at=String(form.get("closes_at"));
 if(!Number.isInteger(weekday)||weekday<0||weekday>6||!/^\d{2}:\d{2}$/.test(opens_at)||!/^\d{2}:\d{2}$/.test(closes_at)||opens_at>=closes_at)redirect("/admin/availability?error=validation");
 const {data:existing}=await supabase.from("weekly_availability").select("opens_at,closes_at").eq("weekday",weekday);
 if(existing?.some((row)=>opens_at<row.closes_at&&closes_at>row.opens_at))redirect("/admin/availability?error=overlap");
 const {error}=await supabase.from("weekly_availability").insert({weekday,opens_at,closes_at});redirect(error?"/admin/availability?error=save":"/admin/availability?saved=1");
}
export async function removeAvailability(form:FormData){const {supabase}=await requireAdmin();await supabase.from("weekly_availability").delete().eq("id",String(form.get("id")));redirect("/admin/availability?saved=1");}
export async function addException(form:FormData){
 const {supabase}=await requireAdmin();const date=String(form.get("exception_date"));const opens=String(form.get("opens_at")||"");const closes=String(form.get("closes_at")||"");const note=String(form.get("note")||"");
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||((opens||closes)&&(!opens||!closes||opens>=closes)))redirect("/admin/availability?error=validation");
 const {data:existing}=await supabase.from("availability_exceptions").select("id").eq("exception_date",date).maybeSingle();
 if(existing)redirect("/admin/availability?error=duplicate");
 const {error}=await supabase.from("availability_exceptions").insert({exception_date:date,opens_at:opens||null,closes_at:closes||null,note:note.slice(0,200)});redirect(error?"/admin/availability?error=save":"/admin/availability?saved=1");
}
export async function removeException(form:FormData){const {supabase}=await requireAdmin();await supabase.from("availability_exceptions").delete().eq("id",String(form.get("id")));redirect("/admin/availability?saved=1");}
export async function savePortfolio(form:FormData){
 const {supabase}=await requireAdmin();const id=String(form.get("id")||"");const title=String(form.get("title")||"").trim().slice(0,100);const category=String(form.get("category")||"").trim().slice(0,80);const description=String(form.get("description")||"").trim().slice(0,500);const artistCredit=String(form.get("artist_credit")||"").trim().slice(0,160);let imageUrl=String(form.get("image_url")||"").trim();const file=form.get("image");
 if(file instanceof File&&file.size){if(file.size>5*1024*1024||!new Set(["image/jpeg","image/png","image/webp","image/avif"]).has(file.type))redirect("/admin/portfolio?error=image");const extension=file.type.split("/")[1];const path=`portfolio/${crypto.randomUUID()}.${extension}`;const {error}=await supabase.storage.from("studio-media").upload(path,file,{contentType:file.type,upsert:false});if(error)redirect("/admin/portfolio?error=upload");imageUrl=supabase.storage.from("studio-media").getPublicUrl(path).data.publicUrl;}
 let validImage=imageUrl.startsWith("/images/")&&!imageUrl.includes("..");try{const image=new URL(imageUrl);validImage=validImage||(image.protocol==="https:"&&(image.hostname==="images.unsplash.com"||image.hostname.endsWith(".supabase.co")));}catch{}
 if(title.length<2||!validImage)redirect("/admin/portfolio?error=validation");const values={title,category,description,artist_credit:artistCredit,image_url:imageUrl,published:form.get("published")==="on"};const query=id?supabase.from("portfolio_items").update(values).eq("id",id):supabase.from("portfolio_items").insert(values);const {error}=await query;redirect(error?"/admin/portfolio?error=save":"/admin/portfolio?saved=1");
}
export async function removePortfolio(form:FormData){const {supabase}=await requireAdmin();await supabase.from("portfolio_items").delete().eq("id",String(form.get("id")));redirect("/admin/portfolio?saved=1");}
