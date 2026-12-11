export type Service = { id: string; name: string; description: string; duration: number; price: number };

// Examples from the brief. Merveille must validate these prices before production.
export const services: Service[] = [
  { id: "retwist", name: "Retwist", description: "Reprise et entretien des racines, avec une attention portée à chaque détail.", duration: 90, price: 40 },
  { id: "starter-locks", name: "Starter Locks", description: "Un nouveau départ, pensé avec vous et adapté à votre texture.", duration: 120, price: 60 },
  { id: "locs-styling", name: "Locs Styling", description: "Une mise en forme libre pour donner une nouvelle expression à vos locks.", duration: 45, price: 25 },
  { id: "entretien-complet", name: "Entretien complet", description: "Entretien des racines et coiffage, un moment pour repartir léger.", duration: 150, price: 75 },
];
