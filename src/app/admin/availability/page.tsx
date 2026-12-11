import { requireAdmin } from "@/lib/admin";
import { addAvailability, addException, removeAvailability, removeException } from "../actions";
import { AdminFrame } from "@/components/admin-frame";

const days = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export default async function Availability({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: weekly }, { data: exceptions }, query] = await Promise.all([
    supabase.from("weekly_availability").select("*").order("weekday"),
    supabase.from("availability_exceptions").select("*").order("exception_date"),
    searchParams,
  ]);
  return <AdminFrame><span className="eyebrow">Agenda · Vos horaires</span><h1>Disponibilités</h1>
    <p>Fuseau utilisé pour les rendez-vous : Europe/Paris.</p>
    {query.saved && <p className="flash">Modification enregistrée.</p>}{query.error && <p className="error">Vérifiez les horaires saisis.</p>}
    <h2 className="serif">Horaires hebdomadaires</h2>
    {weekly?.map((row) => <div className="service-row" key={row.id}><span>{days[row.weekday]}</span><strong>{row.opens_at.slice(0, 5)} — {row.closes_at.slice(0, 5)}</strong><form action={removeAvailability}><input type="hidden" name="id" value={row.id}/><button className="text-link">Supprimer</button></form></div>)}
    <form action={addAvailability} className="admin-stat" style={{ marginTop: 20 }}><h3>Ajouter un créneau régulier</h3><div className="admin-grid"><label>Jour<select name="weekday">{days.map((day, index) => <option value={index} key={day}>{day}</option>)}</select></label><label>Ouverture<input name="opens_at" type="time" required/></label><label>Fermeture<input name="closes_at" type="time" required/></label></div><p><button className="button">Ajouter ↗</button></p></form>
    <h2 className="serif" style={{ marginTop: 50 }}>Exceptions de date</h2><p>Ajoutez une fermeture (horaires vides) ou des horaires spéciaux.</p>
    {exceptions?.map((row) => <div className="service-row" key={row.id}><span>{row.exception_date}</span><strong>{row.opens_at ? `${row.opens_at.slice(0, 5)} — ${row.closes_at.slice(0, 5)}` : "Fermé"}</strong><span>{row.note}</span><form action={removeException}><input type="hidden" name="id" value={row.id}/><button className="text-link">Supprimer</button></form></div>)}
    <form action={addException} className="admin-stat" style={{ marginTop: 20 }}><div className="admin-grid"><label>Date<input name="exception_date" type="date" required/></label><label>Ouverture (vide = fermé)<input name="opens_at" type="time"/></label><label>Fermeture<input name="closes_at" type="time"/></label></div><p><label>Note facultative<input name="note" maxLength={200}/></label></p><button className="button">Ajouter une exception ↗</button></form>
  </AdminFrame>;
}
