# 0001 — Socle technique

Statut : accepté, 11 décembre 2026. Extrait d’une application en production pour servir de base à d’autres.

## Choix

- Cloudflare Workers et Static Assets servent l’API (`/api/*`) et le front (SPA).
- Effect 4 : contrat HttpApi unique (`src/api/Api.ts`) partagé par le serveur et le client typé du front ; Schema pour toute donnée ; services en `Context.Service` et Layers.
- D1 pour le relationnel, par un port minimal `Database` (décision 0007) ; R2 seulement quand des fichiers seront nécessaires.
- Front effect/ui + Panda CSS, sans React (décision 0013).
- TypeScript strict via `effect-tsgo`, oxlint, oxfmt, tests natifs Node ; pnpm.
- Déploiement uniquement par GitHub Actions et Alchemy (décision 0012).

## Frontières

`src/domain/` ne dépend d’aucun fournisseur. `src/api/` définit les échanges. `src/services/` porte les ports et adaptateurs, `src/server/` compose les handlers et Layers. `frontend/features/` accueille une page par domaine.

## Espaces de travail

L’espace de travail porte le périmètre des données. Un compte (`users`) appartient à plusieurs espaces par `memberships` (rôle `admin` ou `member`, désactivation par espace). La session (`sessions`) pointe vers un espace ; changer d’espace met à jour la session. Toute table métier porte `workspace_id`, toute requête est bornée à `CurrentUser.workspaceId`, et ses triggers `sync_*` alimentent la synchronisation (décision 0005).

La première installation crée le premier espace ; sur un hôte public elle est réservée à `ADMIN_EMAIL`. Ensuite, un compte n’entre que par invitation ; un compte connecté peut créer d’autres espaces dont il devient administrateur.

## Conséquences

Aucune donnée privée ni endpoint métier sans `Authorization`. Un endpoint inconnu reste une erreur API et ne retombe pas sur le HTML. Pas de traitement en arrière-plan sans décision chiffrée (décision 0006).
