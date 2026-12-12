import "server-only";
import { getSiteUrl } from "@/lib/site-url";

export type BookingNoticeEvent = "requested" | "confirmed" | "declined" | "cancelled" | "rescheduled";

type BookingNotice = {
  event: BookingNoticeEvent;
  name: string;
  email: string;
  phone: string;
  smsConsent: boolean;
  service: string;
  startsAt: string;
  manageUrl: string;
};

export type NoticeResults = { client: { email: boolean; sms: boolean }; studio: { email: boolean; sms: boolean } };

const copy: Record<BookingNoticeEvent, { clientSubject: string; clientText: string; studioSubject: string; studioText: string }> = {
  requested: {
    clientSubject: "Demande de rendez-vous reçue — merveille.",
    clientText: "Votre demande est bien enregistrée et attend la confirmation de Merveille.",
    studioSubject: "Nouvelle demande de rendez-vous — merveille.",
    studioText: "Une nouvelle demande attend votre réponse dans l’espace de gestion.",
  },
  confirmed: {
    clientSubject: "Votre rendez-vous est confirmé — merveille.",
    clientText: "Merveille a confirmé votre rendez-vous.",
    studioSubject: "Rendez-vous confirmé — merveille.",
    studioText: "Le rendez-vous a été confirmé.",
  },
  declined: {
    clientSubject: "Mise à jour de votre demande — merveille.",
    clientText: "Merveille ne peut pas accepter ce créneau. Vous pouvez choisir une autre date.",
    studioSubject: "Demande refusée — merveille.",
    studioText: "La demande a été refusée.",
  },
  cancelled: {
    clientSubject: "Rendez-vous annulé — merveille.",
    clientText: "Votre rendez-vous a été annulé.",
    studioSubject: "Rendez-vous annulé — merveille.",
    studioText: "Un rendez-vous a été annulé.",
  },
  rescheduled: {
    clientSubject: "Votre rendez-vous a changé de date — merveille.",
    clientText: "La nouvelle date de votre rendez-vous est enregistrée. Elle reste en attente de confirmation si Merveille ne l’a pas encore validée.",
    studioSubject: "Rendez-vous déplacé — merveille.",
    studioText: "Un client a demandé un changement de date. Vérifiez le nouveau créneau dans l’espace de gestion.",
  },
};

function safeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" }).format(new Date(value));
}

async function sendEmail(to: string | undefined, subject: string, html: string) {
  if (!to || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function normalizeE164(value: string | undefined) {
  if (!value) return null;
  const compact = value.trim().replace(/[\s().-]/g, "");
  let normalized = compact;
  if (/^0[1-9]\d{8}$/.test(compact)) normalized = `+33${compact.slice(1)}`;
  else if (/^0033[1-9]\d{8}$/.test(compact)) normalized = `+${compact.slice(2)}`;
  else if (/^33[1-9]\d{8}$/.test(compact)) normalized = `+${compact}`;
  return /^\+[1-9]\d{7,14}$/.test(normalized) ? normalized : null;
}

function normalizeSmsSender(value: string | undefined) {
  const phone = normalizeE164(value);
  if (phone) return phone;
  const senderId = value?.trim();
  return senderId && /^[A-Za-z0-9]{3,11}$/.test(senderId) && /[A-Za-z]/.test(senderId) ? senderId : null;
}

async function sendSms(to: string | undefined, body: string) {
  const { TWILIO_ACCOUNT_SID: accountSid, TWILIO_AUTH_TOKEN: authToken } = process.env;
  const from = process.env.TWILIO_SENDER_ID || process.env.TWILIO_FROM_NUMBER;
  const recipient = normalizeE164(to);
  const sender = normalizeSmsSender(from);
  if (!recipient || !sender || !accountSid || !authToken) return false;
  try {
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    const form = new URLSearchParams({ To: recipient, From: sender, Body: body });
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function emailHtml(greeting: string, message: string, booking: BookingNotice, isStudio: boolean) {
  const date = safeHtml(formatDate(booking.startsAt));
  const service = safeHtml(booking.service);
  const name = safeHtml(booking.name);
  const isFinalClientUpdate = booking.event === "declined" || booking.event === "cancelled";
  const action = isStudio ? `${getSiteUrl()}/admin/bookings` : isFinalClientUpdate ? `${getSiteUrl()}/reservation` : booking.manageUrl;
  const actionLabel = isStudio ? "Ouvrir les rendez-vous" : isFinalClientUpdate ? "Choisir un nouveau rendez-vous" : "Gérer ou annuler mon rendez-vous";
  const actionLink = action ? `<p><a href="${safeHtml(action)}" style="display:inline-block;background:#542b35;color:#fff;padding:12px 18px;text-decoration:none">${actionLabel}</a></p>` : "";
  const oldLinkHint = !isStudio && !action && !isFinalClientUpdate ? "Utilisez aussi le lien de gestion reçu dans le premier e-mail." : "";
  return `<main style="font-family:Arial,sans-serif;line-height:1.6;color:#24211f;max-width:560px;margin:32px auto;padding:24px"><p>merveille. · Hair &amp; Creative Studio</p><h1 style="font-size:24px">${safeHtml(greeting)}</h1><p>${safeHtml(message)}</p><p><strong>${service}</strong><br/>${date}</p>${isStudio ? `<p>Client : ${name}<br/>E-mail : ${safeHtml(booking.email)}<br/>Téléphone : ${safeHtml(booking.phone)}</p>` : ""}<p>${safeHtml(oldLinkHint)}</p>${actionLink}<p style="font-size:12px;color:#68615d">Message automatique lié à votre rendez-vous. Aucune publicité ne sera envoyée.</p></main>`;
}

export async function sendBookingNotifications(booking: BookingNotice): Promise<NoticeResults> {
  const message = copy[booking.event];
  const date = formatDate(booking.startsAt);
  const studioEmail = process.env.STUDIO_EMAIL;
  const studioPhone = process.env.STUDIO_PHONE;
  const clientActionUrl = booking.event === "declined" || booking.event === "cancelled" ? `${getSiteUrl()}/reservation` : booking.manageUrl;
  const clientSms = booking.smsConsent ? sendSms(booking.phone, `merveille. — ${message.clientText} ${booking.service}, ${date}.${clientActionUrl ? ` ${booking.event === "declined" || booking.event === "cancelled" ? "Reprendre:" : "Gérer:"} ${clientActionUrl}` : " Consultez le lien reçu par e-mail pour le gérer."}`) : Promise.resolve(false);
  const studioSms = sendSms(studioPhone, `${message.studioText} ${booking.name} — ${booking.service}, ${date}. ${getSiteUrl()}/admin/bookings`);
  const [clientEmail, studioEmailSent, clientSmsSent, studioSmsSent] = await Promise.all([
    sendEmail(booking.email, message.clientSubject, emailHtml(`Bonjour ${booking.name},`, message.clientText, booking, false)),
    sendEmail(studioEmail, message.studioSubject, emailHtml("Bonjour Merveille,", message.studioText, booking, true)),
    clientSms,
    studioSms,
  ]);
  return { client: { email: clientEmail, sms: clientSmsSent }, studio: { email: studioEmailSent, sms: studioSmsSent } };
}
