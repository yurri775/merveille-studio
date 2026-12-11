-- Démonstration uniquement. Les rendez-vous fictifs ne doivent pas être chargés en production.
insert into public.portfolio_items(title,category,description,image_url,published,sort_order) values
('Le geste juste','Retwist','Visuel éditorial généré, à remplacer par une réalisation autorisée.','/images/retwist-editorial.png',false,1),
('Matière vivante','Locs styling','Visuel éditorial généré, à remplacer par une réalisation autorisée.','/images/locks-styling-editorial.png',false,2),
('Nouveau départ','Starter locks','Visuel éditorial généré, à remplacer par une réalisation autorisée.','/images/starter-locks-editorial.png',false,3);

-- Ouvrez explicitement des créneaux fictifs via le dashboard ou la table weekly_availability.
-- Aucun client ni rendez-vous de démonstration n'est inséré pour éviter l'exposition de données trompeuses.
