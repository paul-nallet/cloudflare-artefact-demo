# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Effect boilerplate

@AGENTS.md

Socle d’application web : authentification, espaces de travail multiples, équipe et invitations, synchronisation et cache de lecture, barre d’actions ⌘K, sur D1 local. Lire `README.md` pour démarrer et ajouter un domaine, `DESIGN.md` pour les règles d'interface, `docs/decisions/0001-socle.md` pour les choix techniques. Déploiement uniquement par GitHub Actions avec Alchemy (`.github/workflows/deploy.yml`, `alchemy.run.ts`, `docs/decisions/0012-alchemy.md`) : production au push sur `main`, aperçu par PR. Jamais de déploiement depuis une session d’agent : ni `alchemy deploy` ni `alchemy destroy`, ni `wrangler deploy` sans `--dry-run`, ni migration `--remote`. `pnpm ci:secrets` reste une action humaine.

## Commandes

- `rtk pnpm dev` : migrations D1 locales, build du front, puis `wrangler dev` sur http://127.0.0.1:8790. Données dans `.wrangler/state`.
- `rtk pnpm frontend` : Vite avec rechargement sur http://127.0.0.1:5174, proxy `/api` vers 8790 (garder `dev` actif).
- `rtk pnpm check` : build, typecheck, oxlint, oxfmt `--check`, tests, `wrangler deploy --dry-run`.
- `rtk pnpm lint:fix` : correctifs oxlint puis oxfmt.
- `rtk pnpm test` ; un seul fichier : `rtk node --import ./test/helpers/resolve.ts --test test/accounts.test.ts` ; un seul test : ajouter `--test-name-pattern "<nom>"`.
- `rtk pnpm format` pour corriger le format ; `rtk pnpm types` régénère `worker-configuration.d.ts` après un changement de `wrangler.jsonc` ; `rtk pnpm gen:api` régénère `frontend/api/` après un changement de `src/api/Api.ts`.
- `rtk pnpm run plan` : aperçu du déploiement de production, sans modification.
- Validation manuelle sur base séparée : `rtk proxy npx wrangler dev --port 8791 --persist-to .wrangler/validation`. Dans le navigateur intégré, réutiliser l'unique entrée `validation` de `.claude/launch.json`.

## Architecture

- `src/index.ts` : Worker. `/api/*` va au handler Effect, le reste aux assets statiques (`public/`, généré par Vite depuis `frontend/`, SPA).
- `src/api/Api.ts` : contrat HttpApi unique (groupes `system`, `auth`, `workspaces`, `team`, `sync`, erreurs HTTP typées, `CurrentUser`, middlewares `SameOrigin` et `Authorization`, ce dernier lié au cookie de session `Session` déclaré par `HttpApiSecurity.apiKey`). Consommé par le serveur et par le client typé du front.
- `src/domain/` : `accounts.ts` (schémas, erreurs métier `Schema.TaggedError` sans statut HTTP, constantes de session), `CurrentUser.ts` (utilisateur et espace courants, garde `admin`), `shared.ts` (briques de schéma : `RequiredText`, `OptionalText`, `CivilDate`, `PageNumber`, `Email`, `Ok`…), `rules.ts` (règles pures de dates par `DateTime`), `json.ts`, `errors.ts` (`InvalidInput`).
- `src/services/` : `Database` est le port minimal (`all`, `first`, `batch` sur des `Statement` construits par `sql(...)`), avec l'adaptateur D1 ; `Sql` l'expose en Effect avec une `SqlError` typée. `Ids` et `Dates` portent l'aléatoire et l'heure : aucun service n'appelle `crypto` ou `new Date()` ; les tests les remplacent par `Ids.sequence()` et `Dates.fixed(instant)`, passés en troisième argument de `createApiHandler`. `Accounts` (comptes, sessions, espaces, équipe) et `Sync` sont des `Context.Service` avec `static layer` et méthodes `Effect.fn`, bornés au `workspaceId` de `CurrentUser`. Les violations de contraintes et triggers sont traduites en erreurs métier via `onViolation('<trigger ou contrainte>', ...)`.
- `src/server/` : un fichier `*Http.ts` par domaine, handlers d'une ligne. `errors.ts` fournit `httpErrors<DomainError>({...})`, table exhaustive vérifiée par le typage. `AccountsHttp.ts` porte les sessions (lecture par `securityDecode`, pose et effacement par `securitySetCookie` : HttpOnly, SameSite=Lax, Secure en https), le contrôle d'origine et les middlewares. `Http.ts` compose les Layers ; `createApiHandler(port)` accepte n'importe quel `DatabasePort`.
- `src/server/ReadCache.ts` enveloppe l'API : lectures GET authentifiées mises en cache par utilisateur, espace et version (`workspace_sync`, incrémentée par triggers) ; `frontend/effect/sync.ts` sonde `/api/sync` et invalide les requêtes affichées quand la version change. Toute nouvelle table d'espace doit avoir ses triggers `sync_*` (voir `docs/decisions/0005-synchronisation-cache.md`).
- `alchemy.run.ts` : pile Alchemy (Worker, D1, assets, variables) ; stage `production` aux noms de `stacks/config.ts`, repris par `AdoptPolicy`, stages `pr-<numéro>` aux noms générés avec commentaire de PR ; tout autre stage ou compte refusé. `stacks/github.ts` crée le jeton Cloudflare de la CI et les secrets GitHub. `wrangler.jsonc` sert au local et doit rester aligné.
- `migrations/` : SQL numéroté, appliqué par Wrangler en local, par Alchemy en production, rejoué intégralement par les tests. Les invariants (dernier admin) vivent dans des triggers et index ; les mutations partent en un seul `batch` atomique.
- `test/` : `node --test` sur TypeScript natif. `test/helpers/database.ts` crée un SQLite en mémoire avec toutes les migrations ; `test/helpers/http.ts` fournit `environment()` (handler, installation, cookie admin).
- `frontend/` : effect/ui et Panda CSS, sans React (`docs/decisions/0013-migration-effect-ui.md`). `main.ts` (client `Api`, thème, montage par `BrowserHost`), `app/` (cadre `App.ts`, routes par hash et pages `Component.lazy` dans `routes.ts`, navigation `sections.ts`, nom dans `brand.ts`), `effect/` (adaptateurs navigateur : hash, réglages, sondeur `sync.ts`, session), `api/` (généré par `gen:api`), `components/` (vues du kit, recettes Panda dans `recipes.ts`, thème dans `panda.config.ts`), `command/` (barre ⌘K à plugins, voir `docs/decisions/0004-barre-actions.md`), `features/` (une page par domaine, avec ses tests `Story`), `lib/` (client API, session, formats).
