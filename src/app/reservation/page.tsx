import { Suspense } from "react";
import { SiteShell } from "@/components/site-shell";
import { BookingForm } from "@/components/booking-form";
import { getServices } from "@/lib/public-data";
export const metadata={title:"Réserver"};
export default async function Booking(){const services=await getServices();return <SiteShell><main className="wrap"><header className="page-intro booking-intro"><span className="eyebrow">Le rendez-vous · En quelques étapes</span><h1>Un moment<br/><em>pour vos locks.</em></h1><p>Choisissez un soin, une date et une heure. Votre demande reste en attente jusqu’à la confirmation de Merveille.</p></header><div className="booking-layout"><aside className="booking-aside"><span className="caption">MERVEILLE · HAIR & CREATIVE STUDIO</span><h2>Le soin, à votre rythme.</h2><p>Les créneaux proposés tiennent compte de la durée du soin et des disponibilités enregistrées.</p><div className="notice">Tarifs indicatifs, à confirmer avant l’ouverture des réservations.</div></aside><Suspense fallback={<p className="loading-message">Chargement du formulaire…</p>}><BookingForm services={services}/></Suspense></div></main></SiteShell>}
