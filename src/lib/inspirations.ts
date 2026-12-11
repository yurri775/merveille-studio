const locksyTariffs = "https://www.locksyshop.com/tarifs-et-rdv?cat=locks";

// Réalisations de référence publiées par Locksy Shop. Elles sont créditées et
// restent clairement séparées des réalisations personnelles de Merveille.
export const lockInspirations = [
  { title: "Départ en twists", note: "Créer les premières séparations", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/01-depart-twists.jpg", alt: "Départ de locks en twists avec coiffure protectrice" },
  { title: "Départ au crochet", note: "Un départ net et défini", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/02-depart-crochet.jpg", alt: "Départ instantané de locks au crochet" },
  { title: "Retwist & barrels", note: "Reprise des racines et coiffage", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/03-retwist-barrels.jpg", alt: "Reprise de locks en twists avec coiffure barrels twists" },
  { title: "Reprise au crochet", note: "Un entretien précis des racines", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/04-retwist-crochet.jpg", alt: "Reprise de locks au crochet broderie" },
  { title: "Latching", note: "Entretenir les repousses", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/05-latching.jpg", alt: "Reprise de locks au crochet latching" },
  { title: "Extensions sur mesure", note: "Ajouter longueur et volume", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/06-extensions-sur-mesure.jpg", alt: "Pose d’extensions de locks sur mesure" },
  { title: "Extensions naturelles", note: "Une longueur déjà préparée", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/07-extensions-naturelles.jpg", alt: "Pose d’extensions de locks déjà faites" },
  { title: "Réparation", note: "Renforcer une locks fragilisée", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/08-reparation.jpg", alt: "Réparation de locks sur la longueur" },
  { title: "Barrels & vanilles", note: "Une coiffure protectrice", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/09-barrels-vanilles.jpg", alt: "Barrels twists et vanilles sur locks" },
  { title: "Chignon en fleur", note: "Une attache sculptée", credit: "Locksy Shop", source: locksyTariffs, image: "/images/locksy/10-chignon-fleur.jpg", alt: "Coiffure barrels twists avec chignon en fleur" },
] as const;

export const heroLockPhoto = lockInspirations[0];
export const studioLockPhoto = lockInspirations[2];

export const servicePhotoById: Record<string, (typeof lockInspirations)[number]> = {
  "starter-locks": lockInspirations[0],
  retwist: lockInspirations[2],
  "locs-styling": lockInspirations[9],
  "entretien-complet": lockInspirations[3],
};
