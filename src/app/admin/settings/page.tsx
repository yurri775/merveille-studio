import { requireAdmin } from "@/lib/admin";
import { AdminFrame } from "@/components/admin-frame";

export default async function Settings() {
  const { user } = await requireAdmin();
  const emailProviderReady = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
  const smsProviderReady = Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && (process.env.TWILIO_SENDER_ID || process.env.TWILIO_FROM_NUMBER));

  return <AdminFrame>
    <span className="eyebrow">Configuration</span>
    <h1>Parametres</h1>
    <p>Les personnes recoivent un e-mail et, si elles y consentent, un SMS a chaque demande. Quand tu confirmes le rendez-vous, elles recoivent aussi la confirmation.</p>
    <div className="admin-grid">
      <article className="admin-stat">
        <span className="caption">E-mail client et studio</span>
        <strong>{emailProviderReady ? "Actif" : "A configurer"}</strong>
        <p>{emailProviderReady ? "Resend et l'adresse d'envoi sont configures." : "Ajouter RESEND_API_KEY et EMAIL_FROM dans les variables Vercel."}</p>
      </article>
      <article className="admin-stat">
        <span className="caption">SMS de confirmation</span>
        <strong>{smsProviderReady ? "Actif" : "A configurer"}</strong>
        <p>{smsProviderReady ? "Twilio est configure. Les SMS client respectent le consentement." : "Ajouter TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN et TWILIO_SENDER_ID dans Vercel."}</p>
      </article>
      <article className="admin-stat">
        <span className="caption">Destinations du studio</span>
        <strong>{process.env.STUDIO_EMAIL && process.env.STUDIO_PHONE ? "Configurees" : "A verifier"}</strong>
        <p>E-mail studio : {process.env.STUDIO_EMAIL ? "defini" : "ajouter STUDIO_EMAIL"}<br />Telephone studio : {process.env.STUDIO_PHONE ? "defini" : "ajouter STUDIO_PHONE"}</p>
      </article>
    </div>
    <div className="admin-stat" style={{ marginTop: 16 }}>
      <span className="caption">Compte connecte</span><p>{user.email}</p>
      <span className="caption">Fuseau horaire</span><p>Europe/Paris</p>
      <span className="caption">Base de donnees</span><p>{process.env.NEXT_PUBLIC_SUPABASE_URL ? "Supabase configure" : "Supabase a configurer"}</p>
    </div>
    <p className="notice">Ne mets jamais les cles API dans un message ou sur une page publique. Ajoute-les dans Vercel → Settings → Environment Variables, puis redeploie.</p>
  </AdminFrame>;
}
