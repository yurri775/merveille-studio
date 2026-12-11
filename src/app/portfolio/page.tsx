import Image from "next/image";
import Link from "next/link";
import { getPortfolio } from "@/lib/public-data";
import { lockInspirations } from "@/lib/inspirations";
import { SiteShell } from "@/components/site-shell";

export const metadata = { title: "Réalisations de Merveille" };

export default async function Portfolio() {
  const portfolio = await getPortfolio();
  return (
    <SiteShell>
      <main className="wrap">
        <header className="page-intro">
          <span className="eyebrow">Le travail du studio</span>
          <h1>Les gestes<br /><em>laissent trace.</em></h1>
          <p>Les coiffures réalisées par Merveille, publiées avec l’accord des personnes photographiées.</p>
        </header>
        {portfolio.length ? (
          <div className="portfolio-grid">
            {portfolio.map((item) => (
              <article className="portfolio-card" key={item.id}>
                <Image src={item.image} alt={`Réalisation du studio : ${item.title}`} width={760} height={900} />
                <div className="card-meta"><strong>{item.title}</strong><span className="caption">{item.category}</span></div>
                {item.artistCredit && <p className="artist-credit">Crédit · {item.artistCredit}</p>}
              </article>
            ))}
          </div>
        ) : (
          <section className="empty-portfolio portfolio-empty-state">
            <div className="portfolio-empty-copy">
              <span className="eyebrow">Galerie de référence</span>
              <h2>Les réalisations<br /><em>de Merveille arrivent.</em></h2>
              <p>Cette galerie accueillera ses propres photos lorsqu’elles pourront être publiées avec l’accord des personnes photographiées. En attendant, voici quelques références de coiffures partagées par Locksy Shop.</p>
              <Link className="button" href="/inspirations">Parcourir les styles</Link>
            </div>
            <div className="portfolio-grid">
              {lockInspirations.slice(0, 3).map((item) => <article className="portfolio-card" key={item.title}><Image src={item.image} alt={item.alt} width={760} height={1000} unoptimized sizes="(max-width:760px) 90vw, 30vw"/><div className="card-meta"><strong>{item.title}</strong></div><span className="artist-credit">Référence coiffure · {item.photographer}</span></article>)}
            </div>
          </section>
        )}
      </main>
    </SiteShell>
  );
}
