# Effect boilerplate

Socle d’application web sur Cloudflare Workers : API Effect 4 (HttpApi, Schema, services et Layers), base D1, front effect/ui + Panda CSS sans React, déploiement par GitHub Actions et Alchemy.

Fourni prêt à l’emploi :

- **Authentification** : installation du premier espace, connexion, déconnexion, sessions en cookie HttpOnly, mots de passe hachés (PBKDF2), limitation des tentatives, contrôle d’origine des mutations.
- **Espaces de travail** : un compte appartient à plusieurs espaces, avec un rôle par espace (`admin`, `member`) ; création, changement et renommage d’espace. Toutes les données sont bornées à l’espace de la session.
- **Équipe** : invitations par lien copiable (nouveau compte ou compte existant), rôles, désactivation, dernier administrateur protégé par trigger.
- **Synchronisation et cache** : version par espace incrémentée par triggers, sondeur unique `/api/sync`, cache de lecture du Worker par utilisateur, espace et version.
- **Barre d’actions ⌘K** à plugins.
- **Outillage** : TypeScript strict (`effect-tsgo`), oxlint (presets `@julr/tooling-configs`, `oxlint-plugin-effect`, règle maison `app/schema-data`), oxfmt, tests `node --test` sur SQLite en mémoire et `effect/ui/testing`.

## Démarrer

Node >= 24.11.1 et pnpm.

```bash
pnpm install
pnpm dev
```

Ouvrir http://127.0.0.1:8790 et créer le premier espace et son administrateur. Le démarrage applique les migrations locales puis compile le front. Les données sont conservées dans `.wrangler/state`. Aucun compte Cloudflare nécessaire.

Pour le rechargement du front, garder `pnpm dev` actif et lancer `pnpm frontend`, puis ouvrir http://127.0.0.1:5174.

## Nouvelle application à partir du socle

1. Renommer : `name` de `package.json`, `wrangler.jsonc` (`name`, `database_name`), `stacks/config.ts` (nom, compte Cloudflare, dépôt, zone, email administrateur), `frontend/app/brand.ts`, `<title>` de `frontend/index.html`, `APPLICATION` dans `src/server/Http.ts`, clé du cookie `Session` dans `src/api/Api.ts`.
2. Adapter la charte : tokens et thème dans `panda.config.ts`, règles dans `DESIGN.md`.
3. Ajouter un domaine (voir ci-dessous), puis décrire le produit dans un `PRODUCT.md`.

## Ajouter un domaine

1. `migrations/000N_<domaine>.sql` : tables avec `workspace_id`, puis les trois triggers `sync_<table>_insert|update|delete` (modèle dans `0002_sync.sql`). `test/sync.test.ts` échoue s’il en manque un.
2. `src/domain/<domaine>.ts` : schémas d’entrée et de sortie (messages en français), erreurs métier `Schema.TaggedError`.
3. `src/services/<Domaine>.ts` : `Context.Service` avec `static layer`, méthodes `Effect.fn`, lecture de `CurrentUser`, chaque requête bornée à `me.workspaceId`.
4. `src/api/Api.ts` : un `HttpApiGroup` avec `.middleware(Authorization)`, ajouté à `Api`.
5. `src/server/<Domaine>Http.ts` : handlers d’une ligne et table `httpErrors<DomainError>({...})` ; composer le service et le groupe dans `src/server/Http.ts`.
6. `pnpm gen:api` régénère `frontend/api/` (requêtes et commandes effect/ui typées).
7. `frontend/features/<domaine>/` : page et tests `Story`/`HtmlScene` ; route dans `frontend/app/routes.ts`, rubrique dans `frontend/app/sections.ts`, plugin ⌘K éventuel dans `frontend/command/plugins/`.
8. Tests du contrat HTTP dans `test/` avec `environment()` de `test/helpers/http.ts`.

## Commandes

- `pnpm dev` : migrations locales, build, `wrangler dev` sur le port 8790.
- `pnpm frontend` : Vite sur le port 5174, proxy `/api` vers 8790.
- `pnpm check` : build, types, lint, format, tests, `wrangler deploy --dry-run`.
- `pnpm lint:fix`, `pnpm format`, `pnpm test`, `pnpm types` (bindings Wrangler), `pnpm gen:api`.
- `pnpm run plan` : aperçu du déploiement de production, sans modification.

## Déploiement

GitHub Actions et Alchemy (`.github/workflows/deploy.yml`, `alchemy.run.ts`) : production à chaque push sur `main`, un aperçu par PR sur base neuve, détruit à la fermeture. Mise en place : renseigner `stacks/config.ts`, puis `pnpm ci:secrets` une fois (crée le jeton Cloudflare de la CI et les secrets GitHub). Détails dans `docs/decisions/0012-alchemy.md`. Sur un hôte public, la première installation est limitée à `ADMIN_EMAIL`.

## Références

`AGENTS.md`, `CLAUDE.md`, `DESIGN.md` et `docs/decisions/`.
