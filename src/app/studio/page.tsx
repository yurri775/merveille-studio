import Image from "next/image";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { studioLockPhoto } from "@/lib/inspirations";

export const metadata = { title: "Le studio" };

export default function Studio() {
  return (
    <SiteShell>
      <main className="wrap">
        <header className="page-intro"><span className="eyebrow">À propos · Merveille</span><h1>Créer avec<br /><em>les racines.</em></h1></header>
        <section className="about section" style={{ paddingTop: 0 }}>
          <div className="about-visual">
            <Image className="about-image" src={studioLockPhoto.image} alt="Un coiffeur noir travaille les locks d’un client noir — photo d’inspiration" width={900} height={1100} />
            <a className="about-image-label caption" href={studioLockPhoto.source} target="_blank" rel="noreferrer">Photo · {studioLockPhoto.photographer} / Pexels · image de référence</a>
          </div>
          <div className="about-copy">
            <h2>Moi, c’est<br /><em>Merveille.</em></h2>
            <p>Étudiante en art et passionnée de coiffure, j’explore les locks comme un espace de création, de culture et d’expression personnelle.</p>
            <p>Je pratique la coiffure pendant mon temps libre et j’organise les rendez-vous autour de mon emploi du temps étudiant. Ici, pas de salon traditionnel : un moment de soin, une conversation et un geste pensé pour vous.</p>
            <div className="signature">Merveille</div>
            <Link className="text-link" href="/inspirations">Voir le carnet d’inspirations ↗</Link>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
