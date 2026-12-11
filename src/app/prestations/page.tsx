import Image from "next/image";
import Link from "next/link";
import { getServices } from "@/lib/public-data";
import { servicePhotoById, lockInspirations } from "@/lib/inspirations";
import { SiteShell } from "@/components/site-shell";

export const metadata = {
  title: "Prestations & tarifs",
  description: "Découvrez les prestations locks de Merveille, les durées indicatives et demandez un rendez-vous en ligne.",
};

const serviceNotes: Record<string, { label: string; detail: string }> = {
  "starter-locks": { label: "Départ", detail: "On échange sur la taille, les séparations et la méthode adaptée à vos cheveux." },
  retwist: { label: "Entretien", detail: "Les racines sont reprises avec soin pour rafraîchir la forme de vos locks." },
  "locs-styling": { label: "Coiffure", detail: "Une mise en forme pensée autour de la longueur et du mouvement de vos locks." },
  "entretien-complet": { label: "Soin complet", detail: "Un temps plus long pour associer entretien des racines et coiffage." },
};

export default async function Services() {
  const services = await getServices();

  return (
    <SiteShell>
      <main className="wrap services-page">
        <header className="page-intro services-hero">
          <span className="eyebrow">Merveille · Locks & création</span>
          <h1>Prestations<br /><em>& tarifs.</em></h1>
          <p>Choisissez l’idée qui vous ressemble. Chaque rendez-vous commence par un échange pour adapter le geste à vos locks et à vos envies.</p>
          <div className="services-hero-actions">
            <Link className="button" href="/reservation">Voir les créneaux</Link>
            <span className="caption">Réservation en ligne · réponse après validation</span>
          </div>
        </header>

        <nav className="service-jump" aria-label="Aller à une prestation">
          {services.map((service) => <a key={service.id} href={`#${service.id}`}>{service.name}</a>)}
          <a href="/inspirations">Toutes les inspirations</a>
        </nav>

        <section className="service-catalog" aria-label="Prestations de locks">
          {services.map((service, index) => {
            const photo = servicePhotoById[service.id] || lockInspirations[index % lockInspirations.length];
            const note = serviceNotes[service.id] || { label: "Locks", detail: service.description };
            return (
              <article className="service-feature" id={service.id} key={service.id}>
                <Link className="service-feature-image" href="/inspirations" aria-label={`Voir les exemples de ${service.name}`}>
                  <Image src={photo.image} alt={photo.alt} fill unoptimized sizes="(max-width:760px) 100vw, 48vw" />
                  <span className="service-image-credit">Référence · {photo.photographer}</span>
                </Link>
                <div className="service-feature-copy">
                  <span className="eyebrow">{String(index + 1).padStart(2, "0")} · {note.label}</span>
                  <h2>{service.name}</h2>
                  <p>{service.description}</p>
                  <p className="service-detail">{note.detail}</p>
                  <div className="service-facts">
                    <span><small>Durée indicative</small><strong>{service.duration} min</strong></span>
                    <span><small>Tarif indicatif</small><strong>{service.price} €</strong></span>
                  </div>
                  <Link className="service-book-link" href={`/reservation?service=${encodeURIComponent(service.id)}`}>Choisir cette prestation</Link>
                </div>
              </article>
            );
          })}
        </section>

        <aside className="service-price-note">
          <span className="eyebrow">Avant de réserver</span>
          <p>Les tarifs et durées affichés sont indicatifs et restent à confirmer avec Merveille selon la longueur, la densité et le travail nécessaire. Les dates ouvertes apparaissent directement dans le formulaire.</p>
        </aside>

        <section className="service-inspiration-cta">
          <div><span className="eyebrow">Besoin d’une idée ?</span><h2>Montrez-nous<br /><em>ce qui vous plaît.</em></h2></div>
          <Link className="button" href="/inspirations">Voir les 10 styles</Link>
        </section>
      </main>
    </SiteShell>
  );
}
