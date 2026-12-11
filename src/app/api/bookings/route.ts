import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendBookingNotifications } from "@/lib/booking-notifications";
import { bookingRequestSchema } from "@/lib/validation/booking";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
    }
  }

  const parsed = bookingRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les coordonnées et les deux consentements." }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return NextResponse.json({ error: "La réservation en ligne n’est pas encore configurée." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_booking", {
    p_service_id: parsed.data.serviceId,
    p_starts_at: parsed.data.startsAt,
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_phone: parsed.data.phone,
    p_note: parsed.data.note,
    p_sms_consent: parsed.data.smsConsent,
  });

  if (error) {
    if (error.code === "23P01") return NextResponse.json({ error: "Ce créneau vient d’être pris. Choisissez-en un autre." }, { status: 409 });
    if (error.code === "PGRST202" || error.code === "42883") return NextResponse.json({ error: "La base de réservation doit être mise à jour avant de prendre des rendez-vous." }, { status: 503 });
    return NextResponse.json({ error: "La demande n’a pas pu être enregistrée. Réessayez." }, { status: 500 });
  }

  const { data: service } = await supabase.from("services").select("name").eq("id", parsed.data.serviceId).maybeSingle();
  const notifications = await sendBookingNotifications({
    event: "requested",
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    smsConsent: parsed.data.smsConsent,
    service: service?.name || parsed.data.serviceId,
    startsAt: parsed.data.startsAt,
    manageUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reservation/manage?token=${data?.manage_token}`,
  });

  return NextResponse.json({ bookingId: data?.id, manageToken: data?.manage_token, status: "pending", serviceName: service?.name || parsed.data.serviceId, notifications: { client: notifications.client } }, { status: 201 });
}
