import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getServices } from "@/lib/public-data";
import { heroLockPhoto, lockInspirations, studioLockPhoto } from "@/lib/inspirations";
import { SiteShell } from "@/components/site-shell";
import { Reveal } from "@/components/reveal";

export default async function Home() {
  const services = await getServices();

  return (
    <SiteShell>
      <main>
        <section className="hero wrap" aria-labelledby="home-title">
          <Reveal className="hero-copy">
            <span className="eyebrow">Artiste indépendante · Locks & création</span>
            <h1 id="home-title">L’art<br />des <em>racines.</em></h1>
            <p>
              Moi, c’est Merveille. Étudiante en art et passionnée de coiffure,
              j’explore les locks comme une matière vivante, entre soin,
              culture et expression personnelle.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/reservation">Imaginer un rendez-vous <ArrowUpRight size={16} /></Link>
              <Link className="quiet-link" href="/prestations">Voir les prestations <ArrowDown size={14} /></Link>
            </div>
            <div className="hero-signature-row">
              <span className="caption">Un studio indépendant</span>
              <span className="hero-rule" aria-hidden="true" />
              <span className="caption">Sur rendez-vous</span>
            </div>
          </Reveal>

          <Reveal className="hero-visual" delay={0.12}>
            <Image
              className="hero-image"
              src={heroLockPhoto.image}
              alt="Portrait d’un homme noir portant des locks — photo d’inspiration"
              fill
              priority
              sizes="(max-width:760px) 90vw, 48vw"
            />
            <div className="hero-stamp" aria-hidden="true"><span>soin<br />&amp;<br />expression</span></div>
            <div className="hero-note">
              <span className="caption">Photo d’inspiration · 01</span>
              <div className="serif hero-note-title">La beauté du geste</div>
              <a className="caption hero-photo-credit" href={heroLockPhoto.source} target="_blank" rel="noreferrer">Photo · {heroLockPhoto.photographer} / Pexels ↗</a>
            </div>
            <span className="hero-index caption">Locks · Carnet créatif</span>
          </Reveal>
        </section>

        <div className="ticker" aria-label="Racines, gestes, culture, expression">
          <div><span>RACINES</span>✳<span>GESTES</span>✳<span>CULTURE</span>✳<span>EXPRESSION</span>✳<span>RACINES</span></div>
        </div>

        <section className="section wrap" aria-labelledby="portfolio-title">
          <div className="section-head">
            <div>
              <span className="eyebrow">01 — Carnet visuel</span>
              <h2 id="portfolio-title">Des locks,<br /><em className="serif">des histoires.</em></h2>
            </div>
            <div className="section-intro">
              <p>Un espace pour les gestes, les textures et les idées qui inspirent Merveille.</p>
              <Link className="text-link" href="/inspirations">Voir les 10 inspirations ↗</Link>
            </div>
          </div>
          <div className="portfolio-grid">
            {lockInspirations.slice(0, 3).map((item, index) => (
              <Link className="portfolio-card" href="/inspirations" key={item.source}>
                <Image src={item.image} alt={`${item.title} sur une personne noire — photo d’inspiration`} width={760} height={900} sizes="(max-width:760px) 45vw, 32vw" />
                <div className="card-meta">
                  <strong>{item.title}</strong>
                  <span className="caption">0{index + 1} / Locks</span>
                </div>
                <span className="artist-credit">Photo · {item.photographer} / Pexels</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="services" aria-labelledby="services-title">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">02 — Le menu</span>
                <h2 id="services-title">Le temps<br />du <em>soin.</em></h2>
              </div>
              <div className="section-intro">
                <p>Des rendez-vous autour de vos locks et de vos envies. On prend le temps de choisir le geste juste.</p>
                <span className="notice">Tarifs indicatifs de la maquette, à confirmer.</span>
              </div>
            </div>
            <div className="service-list">
              {services.slice(0, 4).map((service, index) => (
                <article className="service-row" key={service.id}>
                  <span className="service-num caption">0{index + 1}</span>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <span className="duration">{service.duration} min</span>
                  <span className="price">{service.price} €</span>
                  <Link className="text-link" href={`/reservation?service=${service.id}`}>Choisir ↗</Link>
                </article>
              ))}
            </div>
            <Link className="services-more" href="/prestations">Voir le détail des prestations <ArrowUpRight size={16} /></Link>
          </div>
        </section>

        <section className="section wrap about" aria-labelledby="about-title">
          <div className="about-visual">
            <Image className="about-image" src={studioLockPhoto.image} alt="Un coiffeur noir travaille les locks d’un client noir — photo d’inspiration" width={900} height={1100} sizes="(max-width:760px) 100vw, 42vw" />
            <a className="about-image-label caption" href={studioLockPhoto.source} target="_blank" rel="noreferrer">Photo · {studioLockPhoto.photographer} / Pexels · image de référence</a>
          </div>
          <div className="about-copy">
            <span className="eyebrow">03 — La personne derrière le geste</span>
            <h2 id="about-title">Une tête.<br /><em>Une histoire.</em></h2>
            <p>Moi, c’est Merveille. Étudiante en art et passionnée de coiffure, j’explore les locks comme un espace de création, de culture et d’expression personnelle.</p>
            <p>Je pratique pendant mon temps libre et j’organise les rendez-vous autour de mon emploi du temps étudiant. Chaque rencontre commence par une conversation, pour imaginer la suite ensemble.</p>
            <div className="signature">Merveille</div>
            <Link className="text-link" href="/studio">Découvrir le studio ↗</Link>
          </div>
        </section>

        <section className="booking-note wrap" aria-labelledby="booking-note-title">
          <span className="eyebrow">04 — Comment ça se passe</span>
          <h2 id="booking-note-title">Simplement,<br /><em>à votre rythme.</em></h2>
          <div className="booking-steps">
            <article><span className="caption">01 / Échanger</span><p>Choisissez une prestation et partagez vos envies.</p></article>
            <article><span className="caption">02 / Choisir</span><p>Consultez les dates et horaires réellement ouverts.</p></article>
            <article><span className="caption">03 / Confirmer</span><p>Envoyez votre demande. Le rendez-vous reste à confirmer.</p></article>
          </div>
          <Link className="button" href="/reservation">Voir les disponibilités <ArrowUpRight size={16} /></Link>
        </section>

        <section className="final-cta">
          <span className="eyebrow" style={{ color: "var(--sand)" }}>05 — À votre tour</span>
          <h2>On imagine<br />la suite ?</h2>
          <Link className="button" href="/reservation">Choisir un rendez-vous <ArrowUpRight size={16} /></Link>
        </section>
      </main>
    </SiteShell>
  );
}
