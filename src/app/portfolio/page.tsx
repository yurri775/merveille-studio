import Image from "next/image";
import Link from "next/link";
import { getPortfolio } from "@/lib/public-data";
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
          <section className="empty-portfolio">
            <p>Les premières réalisations de Merveille seront bientôt publiées ici.</p>
            <Link className="text-link" href="/inspirations">Voir les inspirations locks ↗</Link>
          </section>
        )}
      </main>
    </SiteShell>
  );
}
