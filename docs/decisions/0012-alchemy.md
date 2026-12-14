# 0012 — Déploiement par Alchemy depuis GitHub Actions

Statut : accepté. Seul mode de déploiement du socle.

## Choix

- Alchemy v2 (`alchemy`, `@alchemy.run/cloudflare`, `@alchemy.run/github`, versions bêta épinglées) décrit l’infrastructure dans `alchemy.run.ts` : Worker (entrée `src/index.ts`, assets `public/` en SPA, `/api` d’abord au Worker, traces à 5 %), base D1 et ses migrations, variable `ADMIN_EMAIL`. Noms, compte, dépôt et zone viennent de `stacks/config.ts`.
- Aucun déploiement manuel. `.github/workflows/deploy.yml` déploie :
  - **production** à chaque push sur `main` : Worker et base aux noms fixes de `stacks/config.ts`, servis sur `zone.domain`, repris par `AdoptPolicy` s’ils existent déjà ;
  - **un aperçu par PR** (stage `pr-<numéro>`) : Worker et base D1 neuve aux noms générés, adresse publiée en commentaire de la PR, détruits à la fermeture. Les PR venant d’un fork ne sont ni déployées ni détruites.
- Chaque déploiement passe d’abord par `pnpm check`.
- La pile refuse tout stage autre que `production` et `pr-<numéro>`, et tout compte Cloudflare autre que `accountId`.
- Wrangler reste l’outil local : `dev`, migrations locales, `types`, bundle à blanc de `check`. `wrangler.jsonc` doit rester aligné sur `alchemy.run.ts`. Jamais de `wrangler deploy` ni de migration `--remote`.

## Mise en place pour une nouvelle application

1. Créer le dépôt GitHub, renseigner `stacks/config.ts` (compte Cloudflare, zone et domaine, dépôt, noms, email administrateur) et aligner `wrangler.jsonc`.
2. Créer un profil Alchemy `admin` (jeton Cloudflare avec « API Tokens Write », accès GitHub par `gh`), puis `pnpm ci:secrets` : `stacks/github.ts` crée le jeton de la CI (Workers Scripts, D1, Secrets Store, Account Settings en écriture, Workers Tail en lecture ; zone : lecture, DNS et routes Workers) et pousse `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` dans les secrets du dépôt.
3. `pnpm run plan` (profil `default`, OAuth) montre ce que la production recevrait.
4. Pousser sur `main`.

## Stockage d’état

`Cloudflare.state()` garde l’état des piles dans un Worker `alchemy-state-store` adossé à un Durable Object SQLite, créé sur le compte au premier `plan`, partagé par la CI et le poste. Coût négligeable, dans les quotas inclus du plan Workers Paid (décision 0006).

## Migrations

Alchemy applique les migrations en attente pendant le déploiement, avant le nouveau code. Si une migration échoue, le déploiement s’arrête et l’ancien code reste en place ; elles doivent donc rester compatibles avec la version précédente. Les aperçus rejouent toutes les migrations sur une base neuve.

Un fichier déjà appliqué en production ne se modifie ni ne se supprime (`RewrittenMigrationHistoryError`). Un nouveau fichier se range après tous ceux déjà appliqués (`NonLinearMigrationHistoryError`) : renuméroter une migration de PR dépassée avant le merge.

## Retour arrière

Code : revert sur `main`. Données : `wrangler d1 time-travel restore <base> --timestamp=<horodatage>` (30 jours en plan Paid), action humaine. Les migrations ne se défont pas : une correction passe par une nouvelle migration.
