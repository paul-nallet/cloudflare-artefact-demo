# 0005 — Synchronisation des pages et cache de lecture

Statut : accepté, 11 octobre 2026.

## Version d’espace de travail

`workspace_sync` porte une version par espace de travail. Des triggers SQL l’incrémentent à chaque insertion, modification ou suppression dans toute table qui a une colonne `workspace_id` (migration `0002_sync.sql`), ainsi qu’à chaque modification de `workspaces`. Aucun service n’a à y penser : toute écriture, quelle que soit son origine, change la version. `test/sync.test.ts` échoue si une nouvelle table d’espace n’a pas ses trois triggers.

`GET /api/sync` renvoie `{ version }`, lisible par tous les rôles.

## Pages à jour

`frontend/effect/sync.ts` tient un sondeur unique, auquel le composant racine s’abonne pour invalider les requêtes affichées (clés `workspaceKeys`) : un appel à `/api/sync` toutes les 10 secondes tant que l’onglet est visible, toutes les 60 secondes après 5 minutes sans interaction, et immédiatement quand il redevient visible ou que l’utilisateur reprend la main. La première version sert de référence. Si elle change, chaque requête affichée se recharge sans repasser par l’état de chargement. Une écriture réussie déclenche une vérification immédiate.

Le sondage coûte une requête légère par onglet, et les données ne sont relues que lorsque quelque chose a changé.

## Cache de lecture du worker

`src/server/ReadCache.ts` enveloppe le handler de l’API. Pour une requête `GET` authentifiée, hors `/api/auth/*`, une seule requête SQL valide la session et lit la version de l’espace de la session. La clé de cache associe l’utilisateur, l’espace, la version et l’URL : une écriture change la version et rend aussitôt les entrées précédentes inaccessibles, sans invalidation explicite. Seules les réponses 200 sans `Set-Cookie` sont conservées. L’en-tête `x-cache` indique `hit` ou `miss`, et `Cache-Control: no-store` reste en place pour le navigateur.

`ReadCachePort` est le port. Première implémentation : `memoryReadCache`, en mémoire de l’isolat, 500 entrées au plus (LRU), 60 secondes de durée de vie pour borner les réponses qui dépendent de la date du jour. Un adaptateur partagé entre isolats (Cache API, KV) pourra le remplacer sans toucher au reste.

Une lecture servie depuis le cache coûte une requête SQL au lieu de deux pour la session et de plusieurs pour les données. Le Worker répond à `/api/sync` directement depuis cette requête de contrôle (`x-cache: stamp`), sans passer par le handler : une seule requête SQL par sondage. Coûts chiffrés dans la décision 0006.

## Limites

La version est globale à l’espace : une écriture dans un domaine relance aussi les requêtes des autres domaines affichés. Des versions par domaine permettraient de cibler, au prix d’une table de correspondance entre tables, domaines et requêtes.
