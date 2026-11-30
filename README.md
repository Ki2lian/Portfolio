# Portfolio de Ki2lian

## Description

Bienvenue sur mon portfolio ! Ce projet présente mes compétences, mes projets et mes réalisations dans le domaine du développement web. Ce portfolio est une vitrine de mon travail.

## Fonctionnalités

- **Présentation des projets** : Liste de projets avec des descriptions et des liens vers les dépôts GitHub et les démos en direct.
- **Les frameworks** : Liste des frameworks que j'utilise pour les réalisations full-stack.
- **Multi-langue** : Le portfolio est accessible en français et en anglais.
- **Thème** : Le portfolio est disponible en mode sombre et clair, avec la possibilité de changer de mode automatiquement selon le thème de l'appareil.

## Installation

1. Clonez ce dépôt, puis installez les dépendances avec `pnpm install` (cela génère aussi le client Prisma).
2. Copiez `.env.example` vers `.env.local` et remplissez-le (voir ci-dessous).
3. Créez la base SQLite et chargez les projets avec `pnpm db:migrate`.
4. Lancez le serveur avec `pnpm dev` : il sert `https://localhost:3000` (certificat local généré par Next.js, à accepter la première fois), car la connexion GitHub est configurée en HTTPS.

## Administration des projets

Les projets sont dans une base SQLite (`DATABASE_URL`), plus dans le code : ajouter, modifier, masquer, réordonner ou supprimer un projet se fait sur `/fr/admin`, sans rebuild.

- Connexion avec GitHub (better-auth). Seul le compte dont l'identifiant numérique est `ADMIN_GITHUB_ID` peut se connecter ; tout autre compte est refusé avant que quoi que ce soit soit enregistré.
- Il faut créer une OAuth App GitHub avec comme *callback URL* `<BETTER_AUTH_URL>/api/auth/callback/github`.
- Les images envoyées depuis l'admin sont stockées dans `UPLOAD_DIR` et servies par `/api/uploads/`.
- En production, la base et les images vivent dans le volume `/data` du conteneur. Les migrations (`prisma/migrations`) sont appliquées par le serveur à son démarrage. Après avoir changé `prisma/schema.prisma`, lancez `pnpm db:migrate`.

## Site crée avec

- [Next.js](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind](https://tailwindcss.com/)
- [Shadcn UI](https://ui.shadcn.com/)
- [next-intl](https://next-intl.dev/)

## Contact

Pour toute question ou collaboration, n'hésitez pas à me contacter par email à [killian@ki2lian.fr](mailto:killian@ki2lian.fr).