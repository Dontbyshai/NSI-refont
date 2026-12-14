# Guide d'installation de la refonte (version 3)

Ce guide explique, étape par étape, comment mettre le nouveau style sur le site
Alkhwarizmique. **Aucune ligne de PHP n'est à écrire.** Le fonctionnement du site
(formulaires, navigation, sauvegarde, JavaScript existant) ne change pas.

Avant de commencer : faites une copie de sauvegarde des dossiers `css/`, `img/` et `js/` du serveur.

---

## 1. Fichiers à remplacer

Copiez ces fichiers de ce dépôt vers le site, **au même endroit et avec le même nom** :

| Fichier | Ce que c'est |
|---|---|
| `css/general.css` | couleurs, polices, mise en page générale, animations |
| `css/menu.css` | menu à gauche, icônes, dossier « Activités », étapes numérotées |
| `css/responsive.css` | téléphone et tablette |
| `css/login.css` | pages de connexion et d'inscription |
| `css/compte.css` | page « Compte » |
| `css/footer.css` | pied de page |
| `css/activite.css`, `css/fieldset.css`, `css/console_python.css`, `css/code.css`, `css/media.css`, `css/profadmin-style.css`, `css/projet.css`, `css/admin-reglages.css`, `css/debug.css`, `css/team.css`, `css/copy-button.css` | le reste du style (mêmes classes qu'avant) |
| `css/prism/prism.css` | couleurs du code (façon Xcode), clair et sombre |
| `img/logo.svg` | **nouveau logo** (portrait d'al-Khwârizmî + « Alkhwarizmique ») |
| `img/logo_icon.svg` | nouvelle icône d'onglet (favicon) |

Le logo garde le même nom de fichier : **aucune balise `<img>` à modifier.**

## 2. Fichier à ajouter

| Fichier | Rôle |
|---|---|
| `js/refonte.js` (nouveau) | bouton mode clair / sombre, dossier « Activités » repliable, noms d'étapes clairs (« Exercice 1 », « Bilan »), bloc « Ma progression » de l'accueil, barre de chargement, confettis |

Ce fichier est **facultatif** : sans lui, le site marche et garde le nouveau style
(le mode sombre suit alors simplement le réglage de l'ordinateur ou du téléphone).
Il ne modifie aucun formulaire et n'envoie rien au serveur.

## 3. Deux lignes à ajouter dans l'en-tête commun

Dans le fichier PHP qui écrit le `<head>` de toutes les pages (connexion comprise),
juste **après** la ligne `<meta charset="UTF-8">`, ajoutez :

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/js/refonte.js"></script>
```

- La 1ʳᵉ ligne permet un affichage correct sur téléphone.
- La 2ᵉ charge `refonte.js`. Gardez-la dans le `<head>` et **sans** `defer`
  (sinon la page clignote en clair avant de passer en sombre).
- Si le site n'est pas à la racine du domaine, adaptez le chemin (`js/refonte.js`).

C'est tout. Il n'y a rien d'autre à changer.

## 4. Vérifier

1. Ouvrir la page de connexion : carte centrée, logo au-dessus, bouton « Mode sombre » en haut à droite.
2. Se connecter : menu à gauche, dossier « Activités » qui s'ouvre et se ferme.
3. Ouvrir une activité : le menu devient une colonne d'icônes, les étapes 1, 2, 3… s'affichent à gauche.
4. Sur téléphone : barre en haut avec le bouton menu (☰).
5. En cas de souci : remettre les anciens dossiers `css/` et `img/` sauvegardés.

## 5. À savoir

- **Polices** : celles du système (San Francisco sur Mac/iPhone, Segoe UI sur Windows, Roboto sur Android).
  Plus aucun appel à Google Fonts.
- **Couleurs** : bleu et rouge de l'Institution Saint-Alyre. Pas de vert : « fait / réussi » est en bleu,
  « erreur » en rouge.
- **Bloc « Ma progression »** (accueil) : il est calculé dans le navigateur à partir des pourcentages déjà
  affichés sur les pages Activités, Python et Projets. L'élève doit les ouvrir une fois ; c'est propre à chaque
  navigateur. Plus tard, si vous le souhaitez, ces chiffres pourraient être écrits directement par le PHP.
- **Animations** : entrée douce des pages, effet d'appui sur les boutons, barre de chargement pendant le
  changement de page, confettis à l'ouverture d'une activité terminée ou quand toutes les étapes d'une activité
  sont faites. Tout est coupé si l'appareil demande « réduire les animations ».
- **Navigateurs** : Chrome, Edge, Firefox et Safari récents. Le menu replié des activités utilise `:has()`
  (Firefox 121+, 2023) ; avec `refonte.js`, il marche aussi sur les navigateurs plus anciens.
- Les menus professeur / administrateur gardent leurs classes ; ils n'ont pas pu être testés sur la copie
  (elle ne contient que l'espace élève).

## 6. Ce qui ne sert QUE pour l'aperçu (à ne pas installer)

- `preview/preview-nav.js` : fait naviguer les pages copiées sur nsi.shai.biz (il n'y a pas de PHP là-bas).
- `preview/index.html` : la page « Ancien site / Nouveau site » de l'aperçu.
- `pages/` et `pages-publiques/` : copies HTML anonymisées des pages, pour les essais.
- `img/photos/Utilisateurs/avatar.png` : avatar neutre pour les copies.
- `docs/logo/` : les 3 propositions de logo (C « Silhouette » est utilisé, choix de Shaï).
