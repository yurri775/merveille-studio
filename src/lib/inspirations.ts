const locksyTariffs = "https://www.locksyshop.com/tarifs-et-rdv?cat=locks";

// Réalisations de référence publiées par Locksy Shop. Elles sont créditées et
// restent clairement séparées des réalisations personnelles de Merveille.
export const lockInspirations = [
  { title: "Départ en twists", note: "Créer les premières séparations", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_cdb745a5c2e14dbbb9eb026cc73b13cd~mv2.png/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_cdb745a5c2e14dbbb9eb026cc73b13cd~mv2.png", alt: "Départ de locks en twists avec coiffure protectrice" },
  { title: "Départ au crochet", note: "Un départ net et défini", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_87499fcd0ad74154b0679fcd00a533ad~mv2.jpg/v1/fill/w_736%2Ch_1104%2Cal_c%2Cq_85%2Cenc_avif%2Cquality_auto/c93c1e_87499fcd0ad74154b0679fcd00a533ad~mv2.jpg", alt: "Départ instantané de locks au crochet" },
  { title: "Retwist & barrels", note: "Reprise des racines et coiffage", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_c0ad963a8d1e4a82bdbdec2e42f88b6f~mv2.png/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_c0ad963a8d1e4a82bdbdec2e42f88b6f~mv2.png", alt: "Reprise de locks en twists avec coiffure barrels twists" },
  { title: "Reprise au crochet", note: "Un entretien précis des racines", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_9c373e0670444c91b4a8b988b2ae7a35~mv2.png/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_9c373e0670444c91b4a8b988b2ae7a35~mv2.png", alt: "Reprise de locks au crochet broderie" },
  { title: "Latching", note: "Entretenir les repousses", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_f238464ee14346318565f614028e5561~mv2.png/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_f238464ee14346318565f614028e5561~mv2.png", alt: "Reprise de locks au crochet latching" },
  { title: "Extensions sur mesure", note: "Ajouter longueur et volume", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_6fb7c4ffc8c64fdfa838f55801d72b1a~mv2.png/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_6fb7c4ffc8c64fdfa838f55801d72b1a~mv2.png", alt: "Pose d’extensions de locks sur mesure" },
  { title: "Extensions naturelles", note: "Une longueur déjà préparée", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_c3a6d7ab137c4690a69d2dd34a385946~mv2.png/v1/fill/w_980%2Ch_1225%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_c3a6d7ab137c4690a69d2dd34a385946~mv2.png", alt: "Pose d’extensions de locks déjà faites" },
  { title: "Réparation", note: "Renforcer une locks fragilisée", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_595f4c44a5ba4613ba5097d64a331bc3~mv2.jpg/v1/fill/w_736%2Ch_641%2Cal_c%2Cq_85%2Cenc_avif%2Cquality_auto/c93c1e_595f4c44a5ba4613ba5097d64a331bc3~mv2.jpg", alt: "Réparation de locks sur la longueur" },
  { title: "Barrels & vanilles", note: "Une coiffure protectrice", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_0cc6c78f4594422e826d73933dbf4716~mv2.png/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_0cc6c78f4594422e826d73933dbf4716~mv2.png", alt: "Barrels twists et vanilles sur locks" },
  { title: "Chignon en fleur", note: "Une attache sculptée", photographer: "Locksy Shop", source: locksyTariffs, image: "https://static.wixstatic.com/media/c93c1e_b19756776e244c608d995bff275e3222~mv2.png/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/c93c1e_b19756776e244c608d995bff275e3222~mv2.png", alt: "Coiffure barrels twists avec chignon en fleur" },
] as const;

export const heroLockPhoto = lockInspirations[0];
export const studioLockPhoto = lockInspirations[2];

export const servicePhotoById: Record<string, (typeof lockInspirations)[number]> = {
  "starter-locks": lockInspirations[0],
  retwist: lockInspirations[2],
  "locs-styling": lockInspirations[9],
  "entretien-complet": lockInspirations[3],
};
