import Link from "next/link";

export function SiteHeader() {
  return <header className="topbar wrap">
    <Link className="brand" href="/" aria-label="merveille, accueil">merveille<span>.</span></Link>
    <nav className="desktop-nav" aria-label="Navigation principale">
      <Link href="/studio">Le studio</Link><Link href="/inspirations">Inspirations</Link><Link href="/portfolio">Réalisations</Link><Link href="/prestations">Prestations & tarifs</Link>
      <Link className="nav-cta" href="/reservation">Réserver</Link>
    </nav>
    <details className="mobile-nav">
      <summary className="mobile-menu-toggle">Menu</summary>
      <nav className="mobile-menu" aria-label="Navigation mobile">
        <Link href="/studio">Le studio</Link><Link href="/inspirations">Inspirations</Link><Link href="/portfolio">Réalisations</Link><Link href="/prestations">Prestations & tarifs</Link>
        <Link className="nav-cta" href="/reservation">Réserver</Link>
      </nav>
    </details>
  </header>;
}
