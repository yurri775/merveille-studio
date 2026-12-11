"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Clock3 } from "lucide-react";
import type { Service } from "@/lib/data";
import { lockInspirations, servicePhotoById } from "@/lib/inspirations";

type Slot = { starts_at: string };
type AvailabilityResponse = { dates?: string[]; slots?: Slot[]; configured?: boolean; error?: string };
type NotificationResults = { client: { email: boolean; sms: boolean }; studio: { email: boolean; sms: boolean } };
const dateKey = (date: Date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
const steps = ["Prestation", "Date", "Horaire", "Coordonnées"];

export function BookingForm({ services }: { services: Service[] }) {
  const params = useSearchParams();
  const requestedService = params.get("service") || "";
  const [serviceId, setServiceId] = useState(() => services.some((service) => service.id === requestedService) ? requestedService : "");
  const [step, setStep] = useState(() => services.some((service) => service.id === requestedService) ? 2 : 1);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [manageToken, setManageToken] = useState("");
  const [notificationResults, setNotificationResults] = useState<NotificationResults | null>(null);
  const [openDays, setOpenDays] = useState<string[]>([]);
  const [loadingDays, setLoadingDays] = useState(Boolean(serviceId));
  const [weekOffset, setWeekOffset] = useState(0);

  const dates = useMemo(() => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    return Array.from({ length: 21 }, (_, index) => new Date(Date.UTC(value("year"), value("month") - 1, value("day") + index + 1)));
  }, []);
  const visibleDates = dates.slice(weekOffset * 7, (weekOffset + 1) * 7);

  useEffect(() => {
    if (!serviceId) return;
    const controller = new AbortController();
    fetch(`/api/availability?service=${encodeURIComponent(serviceId)}&from=${dateKey(dates[0])}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as AvailabilityResponse;
        if (!response.ok) throw new Error(data.error || "Impossible de charger les dates disponibles.");
        return data;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setOpenDays(data.dates || []);
        if (data.configured === false) setError("La réservation en ligne n’est pas encore configurée.");
        else if (!data.dates?.length) setError("Aucune date n’est ouverte pour cette prestation.");
      })
      .catch((cause: unknown) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Impossible de charger les dates disponibles."); })
      .finally(() => { if (!controller.signal.aborted) setLoadingDays(false); });
    return () => controller.abort();
  }, [serviceId, dates]);

  useEffect(() => {
    if (!serviceId || !day) return;
    const controller = new AbortController();
    fetch(`/api/availability?service=${encodeURIComponent(serviceId)}&date=${day}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as AvailabilityResponse;
        if (!response.ok) throw new Error(data.error || "Impossible de charger les créneaux.");
        return data;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setSlots(data.slots || []);
        if (data.configured === false) setError("La réservation en ligne n’est pas encore configurée.");
      })
      .catch((cause: unknown) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Impossible de charger les créneaux."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [serviceId, day]);

  async function submit(form: FormData) {
    setError("");
    setSubmitting(true);
    try {
      const result = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ serviceId, startsAt: slot, name: form.get("name"), email: form.get("email"), phone: form.get("phone"), note: form.get("note"), consent: form.get("consent") === "on", smsConsent: form.get("smsConsent") === "on" }),
      });
      const data = await result.json();
      if (!result.ok) { setError(data.error || "Une erreur est survenue. Réessayez."); return; }
      setManageToken(data.manageToken);
      setNotificationResults(data.notifications);
      setDone(true);
    } catch {
      setError("La demande n’a pas pu être envoyée. Vérifiez votre connexion et réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  function chooseService(id: string) {
    if (id === serviceId) return;
    setServiceId(id);
    setDay("");
    setSlot("");
    setSlots([]);
    setOpenDays([]);
    setLoading(false);
    setLoadingDays(true);
    setWeekOffset(0);
    setError("");
  }

  function chooseDay(key: string) {
    if (key === day) return;
    setDay(key);
    setSlot("");
    setSlots([]);
    setLoading(true);
    setError("");
  }

  const selected = services.find((service) => service.id === serviceId);
  const selectedDate = dates.find((date) => dateKey(date) === day);
  const dateLabel = selectedDate?.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
  const timeLabel = slot ? new Date(slot).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }) : "";

  if (done) return <section className="booking-success" aria-live="polite"><span className="success-mark"><Check size={23} /></span><span className="eyebrow">Demande envoyée</span><h2>Merci, on se retrouve bientôt.</h2><p>Votre demande attend la confirmation de Merveille. Consultez ci-dessous l’état de l’e-mail et du SMS.</p>{notificationResults && <p className="caption">E-mail : {notificationResults.client.email ? "envoyé" : "non envoyé"} · SMS : {notificationResults.client.sms ? "envoyé" : "non envoyé"}</p>}{manageToken && <p className="notice">Conservez votre lien personnel pour consulter, déplacer ou annuler le rendez-vous : <Link href={"/reservation/manage?token=" + encodeURIComponent(manageToken)}>gérer mon rendez-vous ↗</Link></p>}</section>;

  return <form className="booking-form" action={submit}>
    <ol className="booking-stepper" aria-label="Étapes de réservation">
      {steps.map((label, index) => {
        const number = index + 1;
        const complete = number < step;
        return <li className={`${number === step ? "current" : ""} ${complete ? "complete" : ""}`} aria-current={number === step ? "step" : undefined} key={label}><span className="step-number">{complete ? <Check size={13} /> : `0${number}`}</span><span className="step-label">{label}</span></li>;
      })}
    </ol>

    {selected && <div className="booking-summary" aria-live="polite"><span className="caption">Votre sélection</span><strong>{selected.name}</strong><span>{selected.duration} min · {selected.price} €</span>{dateLabel && <span>{dateLabel}{timeLabel ? ` · ${timeLabel}` : ""}</span>}</div>}

    {step === 1 && <section className="booking-step-panel" aria-labelledby="choose-service-title"><div className="booking-panel-heading"><span className="eyebrow">Étape 01 / 04</span><h2 id="choose-service-title">Quelle prestation vous intéresse ?</h2><p>Choisissez le soin qui correspond à vos envies.</p><p className="booking-pricing-note">Les durées et tarifs affichés sont indicatifs et seront confirmés avec Merveille.</p></div><div className="service-options">{services.map((service, index) => {const photo=servicePhotoById[service.id]||lockInspirations[index%lockInspirations.length];return <button type="button" className={`service-option ${service.id === serviceId ? "selected" : ""}`} key={service.id} onClick={() => chooseService(service.id)} aria-pressed={service.id === serviceId}><Image className="booking-service-image" src={photo.image} alt="" width={76} height={84} unoptimized/><span className="service-option-copy"><strong>{service.name}</strong><small>{service.duration} min · tarif indicatif</small></span><span className="service-option-price">{service.price} €</span></button>;})}</div><div className="booking-nav"><span /><button className="button" type="button" disabled={!selected} onClick={() => setStep(2)}>Choisir une date</button></div></section>}

    {step === 2 && <section className="booking-step-panel" aria-labelledby="choose-date-title"><div className="booking-panel-heading"><span className="eyebrow">Étape 02 / 04</span><h2 id="choose-date-title">Quel jour vous convient ?</h2><p>Choisissez une date ouverte pour {selected?.name.toLowerCase()}.</p></div><div className="week-picker-heading"><span className="caption">Période {weekOffset + 1} / 3</span><div className="week-picker-controls"><button type="button" className="icon-button" aria-label="Période précédente" disabled={weekOffset === 0} onClick={() => setWeekOffset((current) => Math.max(0, current - 1))}><ArrowLeft size={17} /></button><button type="button" className="icon-button" aria-label="Période suivante" disabled={weekOffset === 2} onClick={() => setWeekOffset((current) => Math.min(2, current + 1))}><ArrowRight size={17} /></button></div></div>{loadingDays ? <p className="loading-message" aria-live="polite">Recherche des dates disponibles…</p> : <div className="date-grid">{visibleDates.map((date) => { const key = dateKey(date); const available = openDays.includes(key); return <button type="button" disabled={!available} className={`date-option ${key === day ? "selected" : ""}`} aria-pressed={key === day} aria-label={`${date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" })}${available ? ", disponible" : ", indisponible"}`} key={key} onClick={() => chooseDay(key)}><span>{date.toLocaleDateString("fr-FR", { weekday: "short", timeZone: "Europe/Paris" }).replace(".", "")}</span><strong>{date.toLocaleDateString("fr-FR", { day: "numeric", timeZone: "Europe/Paris" })}</strong><small>{date.toLocaleDateString("fr-FR", { month: "short", timeZone: "Europe/Paris" }).replace(".", "")}</small></button>; })}</div>}{error && <p className="booking-error" role="status">{error}</p>}<div className="booking-nav"><button className="back-button" type="button" onClick={() => { setError(""); setStep(1); }}><ArrowLeft size={16} /> Prestation</button><button className="button" type="button" disabled={!day || loading} onClick={() => { setError(""); setStep(3); }}>Voir les horaires <ArrowRight size={16} /></button></div></section>}

    {step === 3 && <section className="booking-step-panel" aria-labelledby="choose-time-title"><div className="booking-panel-heading"><span className="eyebrow">Étape 03 / 04</span><h2 id="choose-time-title">À quelle heure ?</h2><p className="selected-date-line"><Clock3 size={16} /> {dateLabel}</p></div>{loading ? <p className="loading-message" aria-live="polite">Recherche des créneaux…</p> : slots.length ? <div className="time-grid">{slots.map((availableSlot) => { const label = new Date(availableSlot.starts_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }); return <button type="button" key={availableSlot.starts_at} className={`time-option ${slot === availableSlot.starts_at ? "selected" : ""}`} aria-pressed={slot === availableSlot.starts_at} onClick={() => { setSlot(availableSlot.starts_at); setError(""); }}>{label}</button>; })}</div> : <p className="empty-slots">{error || "Plus de créneau disponible ce jour-là. Choisissez une autre date."}</p>}{error && slots.length > 0 && <p className="booking-error" role="status">{error}</p>}<div className="booking-nav"><button className="back-button" type="button" onClick={() => { setError(""); setStep(2); }}><ArrowLeft size={16} /> Changer de date</button><button className="button" type="button" disabled={!slot} onClick={() => setStep(4)}>Mes coordonnées <ArrowRight size={16} /></button></div></section>}

    {step === 4 && <section className="booking-step-panel" aria-labelledby="your-details-title"><div className="booking-panel-heading"><span className="eyebrow">Étape 04 / 04</span><h2 id="your-details-title">Comment vous joindre ?</h2><p>Votre demande ne sera confirmée qu’après validation de Merveille.</p></div><div className="booking-confirmation-card"><span className="caption">Récapitulatif</span><strong>{selected?.name}</strong><span>{dateLabel} · {timeLabel}</span><span>{selected?.duration} min · {selected?.price} €</span></div><div className="form-field"><label htmlFor="name">Nom complet</label><input id="name" name="name" autoComplete="name" required minLength={2} maxLength={100} /></div><div className="form-field"><label htmlFor="email">Adresse email</label><input id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} /></div><div className="form-field"><label htmlFor="phone">Téléphone mobile</label><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="06 12 34 56 78 ou +33 6 12 34 56 78" required minLength={8} maxLength={30} /></div><div className="form-field"><label htmlFor="note">Un mot sur votre envie <span>(facultatif)</span></label><textarea id="note" name="note" rows={3} maxLength={1000} /></div><div className="consent-field"><input id="consent" name="consent" type="checkbox" required /><span><label htmlFor="consent">J’accepte l’utilisation de mes informations pour traiter ma demande.</label> <Link href="/confidentialite">En savoir plus</Link></span></div><div className="consent-field"><input id="smsConsent" name="smsConsent" type="checkbox" required /><span><label htmlFor="smsConsent">J’accepte de recevoir par SMS les messages utiles à ce rendez-vous (demande, confirmation, changement ou annulation), sans publicité.</label></span></div>{error && <p className="booking-error" role="alert">{error}</p>}<div className="booking-nav"><button className="back-button" type="button" onClick={() => { setError(""); setStep(3); }}><ArrowLeft size={16} /> Changer d’horaire</button><button className="button" type="submit" disabled={submitting}>{submitting ? "Envoi…" : "Envoyer la demande"} {!submitting && <ArrowRight size={16} />}</button></div></section>}
  </form>;
}
