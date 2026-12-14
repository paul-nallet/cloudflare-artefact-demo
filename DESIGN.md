# Design

## Cadre

Composant `Shell` (`frontend/components/Shell.ts`) : navigation latérale dans un cadre, identité et nom de l’espace en tête, compte avec avatar en bas (thème, changer d’espace, se déconnecter). La navigation se replie à 64 px et devient un tiroir sur mobile. À droite, une seule zone de défilement surmontée de deux en-têtes de même hauteur (`sizes.topbar`, 56 px) : le premier porte le fil d’Ariane et défile avec le contenu ; le second, celui de la `Page`, porte les onglets ou le titre, les actions de la page puis les outils du cadre (recherche ⌘K) ; il reste collé en haut et recouvre le premier, sans ombre : sa bordure suffit. Avec des onglets, le titre (24 px, extra-gras) et la description ouvrent le contenu, limité à 1180 px (`sizes.content`). Sur téléphone, les actions de la page passent dans une barre pleine largeur en bas de l’écran. Pas de rail d’outils à droite.

Rubriques livrées : Accueil, Espaces de travail, Équipe (réservée aux administrateurs). Une rubrique se déclare dans `frontend/app/sections.ts` ; ses sous-rubriques sont des entrées imbriquées (`sectionPages`), jamais des onglets dans la page.

## Règles

- Données denses en lignes ou tableaux ; carte pour un widget autonome, pas de grille de cartes par élément.
- Détail : le nom de l’élément est un lien vers une fiche adressable `#rubrique/<id>`. Un seul fil d’Ariane, celui de la barre supérieure (`Espace / Rubrique / Élément`), alimenté par `setCrumb` depuis la fiche. Le retour du navigateur fonctionne.
- Formulaires en dialogue (`EditorDialog`) ; confirmation explicite pour toute action destructive.
- États lisibles sans la seule couleur ; pas de faux chiffres ni de boutons sans action.
- Accessible au clavier, focus visible, icônes nommées, erreurs proches de la saisie.
- Sur téléphone (moins de 768 px) : premier en-tête réduit au menu et à la rubrique, compte dans le tiroir ; formulaires en plein écran, bouton principal pleine largeur ; contrôles agrandis sous le doigt (`pointer: coarse`).

## Construction

Respecter les règles effect/ui et Panda d’AGENTS.md : comportements et ARIA du kit `effect/ui/kit`, chaque partie dessinée une seule fois dans `frontend/components/`, aspect entièrement dans Panda (tokens, recettes, conditions sur les attributs `data-*`).

Le thème Panda (`panda.config.ts`) porte une charte par défaut à remplacer pour chaque application. Il démarre en mode sombre ; le sélecteur propose Clair, Sombre et Système, mémorisé dans le navigateur.

## Charte

Duotone électrique, net, aux arrondis discrets. Les composants n'emploient que les jetons sémantiques (`bg.*`, `fg.*`, `accent`, `danger`…), jamais les couleurs brutes.

| Rôle | Jeton | Clair | Sombre |
| --- | --- | --- | --- |
| Fond de page | `bg.body` | `#f3f4fb` | `#05061f` |
| Surface, carte | `bg.surface`, `bg.card` | `#ffffff` | `#0b0d2e`, `#11143d` |
| Texte | `fg` | `#0b0d2e` | `#f4f5ff` |
| Texte secondaire | `fg.muted` | `#40458f` | `#a9aeea` |
| Accent (bleu électrique) | `accent` | `#2b35ff` | `#8089ff` |
| Second ton (orange vif), avertissement | `warning` | `#c43c00` | `#ff7a45` |
| Danger (framboise) | `danger` | `#d1004a` | `#ff5c8a` |
| Succès | `success` | `#007a45` | `#3ee08f` |
| Information | `info` | `#0062d6` | `#5cb4ff` |

- L'accent porte l'action principale, les liens, le focus et la progression ; le danger, les actions destructives et les erreurs. Les deux restent nettement distincts.
- Contrastes : texte au moins 4,5:1 sur son fond dans les deux thèmes, bord des champs au moins 3:1. Toute nouvelle couleur se vérifie avant d'entrer dans les jetons.
- Arrondis : discrets. `inner` 2 px (parties internes), `control` 4 px (boutons, champs, entrées de menu), `card` 6 px (cartes, cadre du shell), `dialog` 8 px (dialogues) ; seuls le bouton radio, l'avatar et la poignée du curseur restent ronds, parce que la forme y a un sens.
- Typographie : Satoshi (variable, 300 à 900) pour le texte et les titres, titres en gras. La police est hébergée dans `frontend/fonts/` sous licence ITF Free Font License, qui interdit sa redistribution par un dépôt public : passer par l'API Fontshare si le dépôt devient public.
- Icônes : Hugeicons (`@hugeicons/core-free-icons`), trait de 1,5 px, rendues par `Icon` dans `frontend/components/Icon.ts`. Une icône seule porte un libellé (`aria-label` ou infobulle).

## Storybook

Le design system se consulte dans Storybook : `pnpm storybook` (http://127.0.0.1:6006), `pnpm storybook:build` pour la version statique. Les stories sont à côté de leur composant (`frontend/components/*.stories.ts`) ; « Fondations » (`frontend/storybook/Foundations.stories.ts`) montre couleurs, arrondis et un aperçu d'ensemble. `frontend/storybook/demo.ts` monte une vue du kit avec un état local (`set`) et envoie les actions (`act`) au panneau Actions. Tout nouveau composant de `frontend/components/` arrive avec sa story, en clair et en sombre.
