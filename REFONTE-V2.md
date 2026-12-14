# Refonte CSS v2 (menu à gauche, progression, mode sombre)

## Ce qu'il faut faire sur le vrai site
1. Remplacer les fichiers du dossier `css/` par ceux de ce dépôt (mêmes noms).
2. Ajouter le fichier `js/refonte.js` (nouveau, facultatif).
3. Dans l'en-tête PHP commun, juste après `<meta charset="UTF-8">`, ajouter :

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/js/refonte.js"></script>
```

(Le script va dans le `<head>`, sans `defer`, pour appliquer le thème choisi avant l'affichage.)
Rien d'autre : pas de PHP à écrire, aucun fichier JS ou PHP existant modifié.

## Sans refonte.js
Le site marche pareil : menu à gauche, rail d'icônes + pastilles 1, 2, 3 dans les activités,
mode sombre automatique selon le réglage de l'appareil (prefers-color-scheme).
Il manque seulement : le dossier "Activités" repliable, les libellés d'étapes plus clairs
("Exercice 1", "Bilan"...), le bloc "Ma progression" de l'accueil et le bouton Mode sombre/clair.

## Ce que fait refonte.js
- Ne touche à aucun formulaire ni au formulaire caché nav_form ; ne change aucun comportement.
- Thème : bouton Mode sombre/clair, choix gardé dans le navigateur (localStorage "nsi-theme").
- Menu : regroupe les 3 boutons d'activités existants dans un dossier "Activités" (état gardé).
- Activités : ajoute data-label / title sur les boutons d'étapes et un petit en-tête "x / y étapes faites".
- Accueil : lit la progression déjà affichée sur les pages Activités/Python/Projets
  (attribut percent), la garde dans le navigateur, et l'affiche sur l'accueil.
  Tant que l'élève n'a pas ouvert ces pages, un message invite à le faire.

## Pages statiques modifiées (aperçu uniquement)
Les 12 fichiers pages/*.html et pages-publiques/*.html : 2 lignes ajoutées après `<meta charset>`
(la balise viewport et `<script src="../js/refonte.js"></script>`).
