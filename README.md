# merveille. — Hair & Creative Studio

Projet web personnel publié : [démo](https://merveille-studio-ashy.vercel.app/) · [fiche portfolio et formulation CV](PORTFOLIO.md) · [dépôt GitHub](https://github.com/yurri775/merveille-studio).

Application Next.js responsive pour les rendez-vous de merveille. Le code de cette application se trouve à la racine de ce dépôt.

## Démarrer en local

Prérequis : Node.js 20.9 ou plus récent et npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir http://localhost:3000. Sans configuration Supabase, les pages éditoriales et les données de démonstration sont visibles ; la réservation affiche clairement qu’elle ne peut pas enregistrer de demande.

## Stack et architecture

- Next.js App Router, React, TypeScript strict, CSS personnalisée, Framer Motion pour les transitions et Lucide.
- Supabase Auth, PostgreSQL, RLS et Storage. Les opérations sensibles passent par des fonctions SQL `SECURITY DEFINER` ou par des Server Actions contrôlées.
- Les dates sont calculées dans le fuseau `Europe/Paris`. Une contrainte d’exclusion PostgreSQL bloque les chevauchements, y compris les demandes en attente, avec 15 minutes de battement.
- Les polices Playfair Display, Space Grotesk et DM Mono sont chargées via `next/font`.

## Configuration Supabase

1. Créer un projet Supabase.
2. Copier `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` depuis le panneau Connect du projet.
3. Appliquer toutes les migrations `supabase/migrations/` avec la CLI Supabase. Elles créent les tables, les fonctions de créneaux, la contrainte anti-chevauchement, les politiques RLS, le bucket `studio-media`, les horaires et le champ de crédit artiste/photographe du portfolio.
4. Les prestations sont préchargées par la migration. `supabase/seed.sql` ajoute des placeholders de portfolio non publiés ; ne pas le charger si les données de production sont déjà gérées.
5. Ajouter des réalisations depuis l’administration avec les fichiers dont vous détenez les droits. Le champ « Crédit artiste / photographe » est facultatif et s’affiche dans le portfolio public lorsqu’il est renseigné.
6. Créer le compte Merveille via Supabase Auth, puis attribuer le rôle administrateur dans un environnement sécurisé :

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'ADRESSE_DU_COMPTE';
```

Le rôle est lu dans `app_metadata`, que l’utilisateur ne peut pas modifier lui-même. L’application utilise la clé publishable avec les politiques RLS ; aucune clé secrète Supabase n’est nécessaire dans le runtime courant. Les clés `secret` Supabase ne doivent jamais être préfixées par `NEXT_PUBLIC_` ni copiées dans le navigateur.

## Notifications et gestion de rendez-vous

- E-mails : configurer `RESEND_API_KEY`, `EMAIL_FROM` (expéditeur vérifié) et `STUDIO_EMAIL`.
- SMS : configurer un compte Twilio puis `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SENDER_ID` et `STUDIO_PHONE`. En France, l’identifiant de marque doit suivre les exigences Twilio et des opérateurs.
- `NEXT_PUBLIC_APP_URL` doit être le domaine public du site en production pour que les liens reçus par e-mail et SMS fonctionnent.
- Le client reçoit une preuve de demande en attente, puis une notification si Merveille confirme ou refuse. Merveille reçoit la nouvelle demande. Les changements et annulations sont notifiés aux deux parties. Le formulaire demande l’accord explicite pour les SMS transactionnels ; aucun SMS publicitaire n’est envoyé.
- Le lien personnel du client permet de consulter son rendez-vous, demander un autre créneau disponible ou annuler jusqu’à 24 heures avant l’horaire. Une nouvelle date retourne en attente jusqu’à validation de Merveille.
- Les rendez-vous restent enregistrés même si un fournisseur est absent ou refuse un message. L’écran indique si l’e-mail et le SMS client ont été envoyés. Les variables de notification doivent être configurées pour activer ces envois.

## Variables

Voir `.env.example`. `DEMO_MODE=true` désactive l’indexation. Ne committer aucun fichier `.env.local` ni secret.

## Vérification

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

Les tests Vitest couvrent la validation du payload. Les tests Playwright couvrent la page publique et le menu mobile. Les parcours de réservation avec base réelle, les doubles demandes simultanées, l’authentification et les politiques RLS restent à valider avec un projet Supabase configuré.

## Mise en production

1. Valider les prix, les durées, les disponibilités, les textes juridiques et les informations de contact.
2. Garder les références Locksy Shop créditées et séparées des réalisations personnelles de Merveille ; ajouter ses propres photos avec accord des personnes photographiées.
3. Vérifier les variables Vercel et la configuration du rôle administrateur Supabase.
4. Configurer `RESEND_API_KEY`, `EMAIL_FROM` et les identifiants Twilio pour activer les notifications.
5. Régler `NEXT_PUBLIC_APP_URL` sur le domaine public, puis vérifier une réservation de bout en bout.

## Limites actuelles

- Les textes légaux sont des brouillons à compléter. Aucune adresse, localisation, coordonnée ou preuve sociale n’a été inventée.
- Le site est déployé sur Vercel à `https://merveille-studio-ashy.vercel.app` et son code est publié sur GitHub.
- Les photos auto-hébergées dans `public/images/locksy/` sont des références publiées par Locksy Shop, pas des réalisations de Merveille. Les tarifs et durées restent indicatifs et à confirmer.
- Les notifications Resend et Twilio doivent encore être configurées pour envoyer de vrais emails et SMS.
- Le calendrier admin présente les rendez-vous en liste ; rappels automatiques avant le jour du rendez-vous restent à finaliser.
- Les tests d’intégration/e2e, la limitation anti-abus au niveau edge, et la mesure Lighthouse ne sont pas inclus dans cette première implémentation.
