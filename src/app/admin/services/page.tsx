import { requireAdmin } from "@/lib/admin";
import { saveService } from "../actions";
import { AdminFrame } from "@/components/admin-frame";

export default async function ServicesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: rows }, query] = await Promise.all([supabase.from("services").select("*").order("sort_order"), searchParams]);
  return <AdminFrame><span className="eyebrow">Catalogue · Administration</span><h1>Prestations</h1>
    {query.saved && <p className="flash">Prestation enregistrée.</p>}{query.error && <p className="error">Vérifiez les champs ou la configuration de la base.</p>}
    <form action={saveService} className="admin-stat" style={{ marginBottom: 26 }}><h2 className="serif">Créer une prestation</h2><div className="admin-grid"><label>Identifiant URL<input name="id" required placeholder="retwist"/></label><label>Nom<input name="name" required/></label><label>Durée (minutes)<input name="duration" type="number" min="15" max="480" required/></label><label>Tarif (€)<input name="price" type="number" min="0" step="0.5" required/></label></div><label>Description<input name="description" maxLength={500}/></label><p><label><input name="active" type="checkbox" defaultChecked/> Active</label></p><button className="button">Ajouter ↗</button></form>
    <h2 className="serif">Prestations existantes</h2>{rows?.map((service) => <form action={saveService} className="admin-stat" style={{ marginBottom: 12 }} key={service.id}><div className="admin-grid"><label>Identifiant<input name="id" value={service.id} readOnly/></label><label>Nom<input name="name" required defaultValue={service.name}/></label><label>Durée (minutes)<input name="duration" type="number" min="15" max="480" required defaultValue={service.duration_minutes}/></label><label>Tarif (€)<input name="price" type="number" min="0" step="0.5" required defaultValue={service.price_cents/100}/></label></div><label>Description<input name="description" maxLength={500} defaultValue={service.description}/></label><p><label><input name="active" type="checkbox" defaultChecked={service.active}/> Active</label></p><button className="text-link">Enregistrer</button></form>)}
  </AdminFrame>;
}
