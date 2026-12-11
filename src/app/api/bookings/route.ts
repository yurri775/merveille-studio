import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {bookingRequestSchema} from "@/lib/validation/booking";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) { try { if (new URL(origin).host !== request.headers.get("host")) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 }); } catch { return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 }); } }
  const parsed = bookingRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez les informations du formulaire." }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Mode démonstration : connectez Supabase pour enregistrer une vraie demande." }, { status: 503 });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_booking", {
    p_service_id: parsed.data.serviceId,
    p_starts_at: parsed.data.startsAt,
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_phone: parsed.data.phone,
    p_note: parsed.data.note,
  });
  if (error) return NextResponse.json({ error: error.code === "23P01" ? "Ce créneau vient d’être pris. Choisissez-en un autre." : "La demande n’a pas pu être enregistrée. Réessayez." }, { status: 409 });
  let emailSent = false;
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    const safe = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
    try {
      const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({
        from: process.env.EMAIL_FROM, to: [parsed.data.email], subject: "Votre demande de rendez-vous — merveille.",
        html: `<p>Bonjour ${safe(parsed.data.name)},</p><p>Votre demande de rendez-vous a bien été enregistrée. Elle reste en attente de confirmation par Merveille.</p><p><a href="${process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000"}/reservation/manage?token=${data?.manage_token}">Gérer cette demande</a></p><p>merveille. — L’art des racines.</p>`,
      }) });
      emailSent = response.ok;
    } catch { /* Booking is already persisted. Email failure must not create another booking. */ }
  }
  return NextResponse.json({ bookingId: data?.id, manageToken: data?.manage_token, status: "pending", emailSent }, { status: 201 });
}
