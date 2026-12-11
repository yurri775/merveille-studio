import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sendBookingNotifications } from "@/lib/booking-notifications";

const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);
const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("details"), token: tokenSchema }),
  z.object({ action: z.literal("cancel"), token: tokenSchema }),
  z.object({ action: z.literal("reschedule"), token: tokenSchema, startsAt: z.string().datetime({ offset: true }) }),
]);

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
    }
  }
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Lien ou demande invalide." }, { status: 400 });

  const supabase = await createClient();
  const { data: rows, error: detailError } = await supabase.rpc("get_booking_manage_details", { p_token: parsed.data.token });
  if (detailError) {
    if (detailError.code === "PGRST202" || detailError.code === "42883") return NextResponse.json({ error: "La base de réservation doit être mise à jour." }, { status: 503 });
    return NextResponse.json({ error: "Impossible de consulter ce rendez-vous." }, { status: 503 });
  }
  const booking = Array.isArray(rows) ? rows[0] : null;
  if (!booking) return NextResponse.json({ error: "Ce lien a expiré ou est invalide." }, { status: 404 });

  if (parsed.data.action === "details") {
    return NextResponse.json({ booking: { serviceId: booking.service_id, serviceName: booking.service_name, startsAt: booking.starts_at, status: booking.status } });
  }

  if (parsed.data.action === "cancel") {
    const { data: cancelled, error } = await supabase.rpc("cancel_booking", { p_token: parsed.data.token });
    if (error) return NextResponse.json({ error: "Impossible de traiter cette demande." }, { status: 503 });
    if (!cancelled) return NextResponse.json({ error: "Ce rendez-vous ne peut plus être annulé en ligne. Écrivez à Merveille." }, { status: 409 });
    await sendBookingNotifications({
      event: "cancelled", name: booking.customer_name, email: booking.customer_email, phone: booking.customer_phone,
      smsConsent: booking.customer_sms_consent, service: booking.service_name, startsAt: booking.starts_at,
      manageUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reservation`,
    });
    return NextResponse.json({ cancelled: true });
  }

  const { data: rescheduled, error } = await supabase.rpc("reschedule_booking", { p_token: parsed.data.token, p_new_starts_at: parsed.data.startsAt });
  if (error) return NextResponse.json({ error: "Impossible de déplacer ce rendez-vous." }, { status: 503 });
  if (!rescheduled) return NextResponse.json({ error: "Ce créneau n’est plus disponible, ou le rendez-vous est à moins de 24 heures." }, { status: 409 });

  await sendBookingNotifications({
    event: "rescheduled", name: booking.customer_name, email: booking.customer_email, phone: booking.customer_phone,
    smsConsent: booking.customer_sms_consent, service: booking.service_name, startsAt: parsed.data.startsAt,
    manageUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reservation/manage?token=${parsed.data.token}`,
  });
  return NextResponse.json({ rescheduled: true, status: "pending" });
}
