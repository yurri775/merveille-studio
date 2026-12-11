import Image from "next/image";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { lockInspirations } from "@/lib/inspirations";

export const metadata = {
  title: "10 inspirations de locks",
  description: "Dix styles de locks sur des personnes noires, sélectionnés pour inspirer votre prochain rendez-vous.",
};

export default function Inspirations() {
  return (
    <SiteShell>
      <main className="wrap">
        <header className="page-intro inspiration-intro">
          <span className="eyebrow">Le carnet · 10 styles</span>
          <h1>Locks, <em>à votre façon.</em></h1>
          <p>Dix pistes pour trouver une coupe ou une mise en forme qui vous ressemble. Enregistrez votre préférée et montrez-la à Merveille pendant la réservation.</p>
          <p className="notice inspiration-notice">Photos de référence de personnes noires, signées par leurs photographes. Elles servent d’inspiration, ne montrent pas des prestations réalisées par Merveille et ne signifient pas que les modèles recommandent le studio.</p>
        </header>
        <div className="inspiration-grid">
          {lockInspirations.map((item, index) => (
            <article className="inspiration-card" key={item.source}>
              <a href={item.source} target="_blank" rel="noreferrer" aria-label={`Voir la photo originale de ${item.title} sur Pexels`}>
                <Image src={item.image} alt={`${item.title} sur une personne noire — photo d'inspiration`} width={760} height={900} sizes="(max-width:760px) 46vw, (max-width:1100px) 30vw, 22vw" />
              </a>
              <div className="inspiration-meta">
                <span className="caption">{String(index + 1).padStart(2, "0")} · {item.note}</span>
                <h2>{item.title}</h2>
                <a className="photo-credit" href={item.source} target="_blank" rel="noreferrer">Photo · {item.photographer} / Pexels ↗</a>
              </div>
            </article>
          ))}
        </div>
        <section className="inspiration-cta">
          <p>Une idée vous plaît ? Gardez la référence, puis dites à Merveille ce que vous souhaitez adapter à vos locks.</p>
          <Link className="button" href="/reservation">Choisir un rendez-vous ↗</Link>
        </section>
      </main>
    </SiteShell>
  );
}
