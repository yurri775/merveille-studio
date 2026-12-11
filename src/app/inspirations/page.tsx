import Image from "next/image";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { lockInspirations } from "@/lib/inspirations";

export const metadata = {
  title: "Inspirations locks",
  description: "Des coiffures et techniques de locks réalisées par l’équipe de Locksy Shop, pour préciser votre idée avant le rendez-vous.",
};

export default function Inspirations() {
  return (
    <SiteShell>
      <main className="wrap">
        <header className="page-intro inspiration-intro">
          <span className="eyebrow">Styles & techniques · 10 références</span>
          <h1>Votre idée,<br /><em>en images.</em></h1>
          <p>Départs, reprises, coiffures et réparations : parcourez des exemples concrets pour montrer à Merveille ce que vous aimez.</p>
          <p className="notice inspiration-notice">Photos de référence publiées par Locksy Shop. Elles illustrent des techniques et ne sont pas présentées comme des réalisations de Merveille.</p>
        </header>
        <div className="inspiration-grid">
          {lockInspirations.map((item, index) => (
            <article className="inspiration-card" key={item.title}>
              <a href={item.source} target="_blank" rel="noreferrer" aria-label={`Voir la référence ${item.title} sur le site Locksy Shop`}>
                <Image src={item.image} alt={item.alt} width={760} height={1000} unoptimized sizes="(max-width:760px) 46vw, (max-width:1100px) 30vw, 22vw" />
              </a>
              <div className="inspiration-meta">
                <span className="caption">{String(index + 1).padStart(2, "0")} · {item.note}</span>
                <h2>{item.title}</h2>
                <a className="photo-credit" href={item.source} target="_blank" rel="noreferrer">Référence coiffure · {item.photographer}</a>
              </div>
            </article>
          ))}
        </div>
        <section className="inspiration-cta">
          <p>Une idée vous plaît ? Gardez la référence, puis dites à Merveille ce que vous souhaitez adapter à vos locks.</p>
          <Link className="button" href="/reservation">Choisir un rendez-vous</Link>
        </section>
      </main>
    </SiteShell>
  );
}
