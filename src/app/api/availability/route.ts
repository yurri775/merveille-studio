import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const service = searchParams.get("service");
  const date = searchParams.get("date");
  const from = searchParams.get("from");
  if (!service || ((!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) && (!from || !/^\d{4}-\d{2}-\d{2}$/.test(from)))) return NextResponse.json({ error: "Paramètres invalides." }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ slots: [], dates: [], configured: false });
  const supabase = await createClient();
  const { data, error } = from
    ? await supabase.rpc("available_dates", { p_service_id: service, p_from: from, p_days: 21 })
    : await supabase.rpc("available_slots", { p_service_id: service, p_date: date! });
  if (error) return NextResponse.json({ error: "Les disponibilités ne sont pas accessibles." }, { status: 503 });
  return NextResponse.json(from ? { dates: (data ?? []).map((item: { available_date: string }) => item.available_date), configured: true } : { slots: data ?? [], configured: true });
}
