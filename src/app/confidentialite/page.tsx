import { SiteShell } from "@/components/site-shell";

export const metadata = { title: "Confidentialité" };

export default function Privacy() {
  return <SiteShell><main className="wrap privacy-page"><span className="eyebrow">Vos données</span><h1>Politique de<br /><em>confidentialité.</em></h1>
    <p>Les informations du formulaire servent uniquement à traiter une demande et à organiser le rendez-vous.</p>
    <h2 className="serif">Informations utilisées</h2><p>Nom, adresse e-mail, numéro de téléphone, prestation choisie, date et note facultative. Le téléphone sert aux SMS utiles au rendez-vous : réception de la demande, confirmation, changement ou annulation. Aucun message publicitaire n’est envoyé.</p>
    <h2 className="serif">Notifications et services</h2><p>Les e-mails et SMS ne sont envoyés qu’après configuration des services de notification. Le site peut utiliser Supabase pour enregistrer les demandes, Resend pour les e-mails et Twilio pour les SMS.</p>
    <h2 className="serif">Lien personnel de gestion</h2><p>Après une demande, un lien privé permet de consulter le rendez-vous, demander un changement de date ou l’annuler. Toute nouvelle date reste en attente de confirmation par Merveille. Le lien doit rester personnel.</p>
    <h2 className="serif">Conservation et droits</h2><p>Avant l’ouverture publique, Merveille doit compléter la durée de conservation des données, ses coordonnées de responsable du traitement et le moyen de la contacter pour exercer les droits d’accès, de rectification ou d’effacement.</p>
    <p className="notice">Cette notice décrit le fonctionnement prévu. Complétez les informations manquantes avant de publier le site.</p>
  </main></SiteShell>;
}
