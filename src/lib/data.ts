export type Service = { id: string; name: string; description: string; duration: number; price: number; image: string };

// Examples from the brief. Merveille must validate these prices before production.
export const services: Service[] = [
  { id: "retwist", name: "Retwist", description: "Reprise et entretien des racines, avec une attention portée à chaque détail.", duration: 90, price: 40, image: "/images/retwist-editorial.png" },
  { id: "starter-locks", name: "Starter Locks", description: "Un nouveau départ, pensé avec vous et adapté à votre texture.", duration: 120, price: 60, image: "/images/starter-locks-editorial.png" },
  { id: "locs-styling", name: "Locs Styling", description: "Une mise en forme libre pour donner une nouvelle expression à vos locks.", duration: 45, price: 25, image: "/images/locks-styling-editorial.png" },
  { id: "entretien-complet", name: "Entretien complet", description: "Entretien des racines et coiffage, un moment pour repartir léger.", duration: 150, price: 75, image: "/images/locks-hero.png" },
];

// Generated editorial placeholders; not Merveille's work. Replace via the admin portfolio before launch.
export const portfolio = [
  { id: "01", title: "Le geste juste", category: "Retwist", image: "/images/retwist-editorial.png", artistCredit: "" },
  { id: "02", title: "Matière vivante", category: "Locs styling", image: "/images/locks-styling-editorial.png", artistCredit: "" },
  { id: "03", title: "Nouveau départ", category: "Starter locks", image: "/images/starter-locks-editorial.png", artistCredit: "" },
];
