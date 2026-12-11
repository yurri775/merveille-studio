"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

type Booking = { serviceId: string; serviceName: string; startsAt: string; status: string };
type ApiResult = { booking?: Booking; error?: string; cancelled?: boolean; rescheduled?: boolean; status?: string };
type Slot = { starts_at: string };
const tomorrowInParis = () => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return new Date(Date.UTC(value("year"), value("month") - 1, value("day") + 1)).toISOString().slice(0, 10);
};
const displayDate = (value: string) => new Date(value).toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });

function Manager() {
  const token = useSearchParams().get("token") || "";
  const [booking, setBooking] = useState<Booking | null>(null);
  const [dates, setDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!/^[a-f0-9]{64}$/.test(token)) { setLoading(false); return; }
    const controller = new AbortController();
    fetch("/api/bookings/manage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "details", token }), signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as ApiResult;
        if (!response.ok || !data.booking) throw new Error(data.error || "Ce lien ne permet pas de retrouver le rendez-vous.");
        setBooking(data.booking);
      })
      .catch((cause: unknown) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Impossible de charger le rendez-vous."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token]);

  useEffect(() => {
    if (!booking?.serviceId) return;
    const controller = new AbortController();
    fetch(`/api/availability?service=${encodeURIComponent(booking.serviceId)}&from=${tomorrowInParis()}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as { dates?: string[]; error?: string };
        if (!response.ok) throw new Error(data.error || "Impossible de charger les dates.");
        setDates(data.dates || []);
      })
      .catch((cause: unknown) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Impossible de charger les dates."); });
    return () => controller.abort();
  }, [booking?.serviceId]);

  useEffect(() => {
    if (!booking?.serviceId || !selectedDate) return;
    const controller = new AbortController();
    setLoadingSlots(true);
    setSelectedSlot("");
    fetch(`/api/availability?service=${encodeURIComponent(booking.serviceId)}&date=${selectedDate}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as { slots?: Slot[]; error?: string };
        if (!response.ok) throw new Error(data.error || "Impossible de charger les horaires.");
        setSlots(data.slots || []);
      })
      .catch((cause: unknown) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Impossible de charger les horaires."); })
      .finally(() => { if (!controller.signal.aborted) setLoadingSlots(false); });
    return () => controller.abort();
  }, [booking?.serviceId, selectedDate]);

  const canManage = Boolean(booking && ["pending", "confirmed"].includes(booking.status) && new Date(booking.startsAt).getTime() > Date.now() + 24 * 60 * 60 * 1000);

  async function sendAction(action: "cancel" | "reschedule") {
    setError("");
    setMessage("");
    if (action === "cancel" && !window.confirm("Confirmer l’annulation de ce rendez-vous ?")) return;
    if (action === "reschedule" && !selectedSlot) return;
    setBusy(true);
    try {
      const response = await fetch("/api/bookings/manage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, token, ...(action === "reschedule" ? { startsAt: selectedSlot } : {}) }) });
      const data = await response.json() as ApiResult;
      if (!response.ok) throw new Error(data.error || "La modification n’a pas abouti.");
      if (action === "cancel") {
        setBooking((current) => current ? { ...current, status: "cancelled" } : current);
        setMessage("Le rendez-vous est annulé. Merveille reçoit une notification.");
      } else {
        setBooking((current) => current ? { ...current, startsAt: selectedSlot, status: "pending" } : current);
        setMessage("La nouvelle date est demandée. Elle sera confirmée par Merveille.");
        setSelectedDate("");
        setSelectedSlot("");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  const dateOptions = useMemo(() => dates.map((date) => ({ value: date, label: new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }) })), [dates]);

  return <main className="wrap manage-page"><span className="eyebrow">Gestion de rendez-vous</span><h1>Mon<br /><em>rendez-vous.</em></h1>
    {loading && <p role="status">Chargement du rendez-vous…</p>}
    {!loading && !/^[a-f0-9]{64}$/.test(token) && <p className="error">Lien invalide. Ouvrez le lien personnel reçu après votre demande.</p>}
    {booking && <section className="manage-card"><span className="caption">Votre rendez-vous · {booking.status === "pending" ? "en attente" : booking.status === "confirmed" ? "confirmé" : booking.status}</span><h2>{booking.serviceName}</h2><p>{displayDate(booking.startsAt)}</p>
      {message && <p className="flash" role="status">{message}</p>}
      {canManage && <><p className="manage-explainer">Vous pouvez modifier la date ou annuler jusqu’à 24 heures avant le rendez-vous. Une nouvelle date doit être confirmée par Merveille.</p><div className="manage-controls"><label htmlFor="manage-date">Nouvelle date</label><select id="manage-date" value={selectedDate} onChange={(event) => { setSelectedDate(event.target.value); setError(""); }}><option value="">Choisir une date</option>{dateOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select>{selectedDate && <><label htmlFor="manage-slot">Horaire disponible</label><select id="manage-slot" value={selectedSlot} disabled={loadingSlots} onChange={(event) => setSelectedSlot(event.target.value)}><option value="">{loadingSlots ? "Recherche…" : "Choisir un horaire"}</option>{slots.filter((slot) => slot.starts_at !== booking.startsAt).map((slot) => <option value={slot.starts_at} key={slot.starts_at}>{new Date(slot.starts_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}</option>)}</select><button className="button" disabled={busy || !selectedSlot} onClick={() => sendAction("reschedule")}>{busy ? "En cours…" : "Demander ce changement"}</button></>}<button className="manage-cancel" disabled={busy} onClick={() => sendAction("cancel")}>Annuler ce rendez-vous</button></div></>}
      {booking && ["pending", "confirmed"].includes(booking.status) && !canManage && <p className="notice">Pour un changement ou une annulation à moins de 24 heures, contactez directement Merveille.</p>}
      {error && <p className="booking-error" role="alert">{error}</p>}
      {!canManage && !["pending", "confirmed"].includes(booking.status) && <p>Ce rendez-vous ne peut plus être modifié en ligne. <Link className="text-link" href="/contact">Contacter Merveille ↗</Link></p>}
    </section>}
    {error && !booking && <p className="booking-error" role="alert">{error}</p>}
  </main>;
}

export default function Manage() {
  return <SiteShell><Suspense fallback={<main className="wrap manage-page">Chargement…</main>}><Manager /></Suspense></SiteShell>;
}
