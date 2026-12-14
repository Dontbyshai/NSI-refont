# Guide d'installation de la refonte (version 4.1, style « terminal »)

Ce guide explique, étape par étape, comment mettre le nouveau style sur le site
Alkhwarizmique. **Aucune ligne de PHP n'est à écrire.** Le fonctionnement du site
(formulaires, navigation, sauvegarde, JavaScript existant) ne change pas.

Avant de commencer : faites une copie de sauvegarde des dossiers `css/`, `img/` et `js/` du serveur.

---

## 1. Fichiers à remplacer

Copiez ces fichiers de ce dépôt vers le site, **au même endroit et avec le même nom** :

| Fichier | Ce que c'est |
|---|---|
| `css/general.css` | couleurs, police, mise en page générale, animations, touche « terminal » |
| `css/menu.css` | menu à gauche, touches [1]…[6], dossier « Activités », étapes numérotées |
| `css/responsive.css` | téléphone et tablette |
| `css/login.css` | pages de connexion et d'inscription |
| `css/compte.css` | page « Compte » |
| `css/footer.css` | pied de page |
| `css/activite.css`, `css/fieldset.css`, `css/console_python.css`, `css/code.css`, `css/media.css`, `css/profadmin-style.css`, `css/projet.css`, `css/admin-reglages.css`, `css/debug.css`, `css/team.css`, `css/copy-button.css` | le reste du style (mêmes classes qu'avant) |
| `css/prism/prism.css` | couleurs du code |
| `img/logo.svg` | logo (portrait d'al-Khwârizmî + « Alkhwarizmique ») |
| `img/logo_icon.svg` | icône d'onglet (favicon) |

Le plus simple : **remplacer tout le dossier `css/`**. Le logo garde le même nom de fichier :
**aucune balise `<img>` à modifier.**

## 2. À ajouter

| Fichier ou dossier | Rôle |
|---|---|
| `fonts/` (nouveau dossier, à mettre à la racine du site, à côté de `css/`) | les polices IBM Plex Mono (menu, boutons, code) et IBM Plex Sans (longs textes de cours) : 11 fichiers `.woff2` et la licence `OFL.txt` (licence libre, gratuite, usage autorisé sur un site) |
| `js/refonte.js` (nouveau) | mode clair / sombre, dossier « Activités », noms d'étapes clairs, bloc « Ma progression », fond animé, barre d'état, raccourcis clavier, bouton « mes commentaires », indicateur de chargement, confettis |

- Sans le dossier `fonts/`, le site marche quand même : il prend la police « machine à écrire »
  de l'ordinateur (Menlo, Consolas…) et la police sans empattement du système pour les textes.
- Si le serveur envoie les `.woff2` avec un mauvais type (`application/octet-stream`), les navigateurs
  les lisent quand même ; pour bien faire, déclarer `font/woff2` pour l'extension `.woff2`.
- `refonte.js` est **facultatif** : sans lui, le site marche et garde le nouveau style
  (sans fond animé, et la zone « Mes commentaires » reste affichée comme avant).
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

1. Page de connexion : une « fenêtre » noire et blanche centrée, bouton « [t] Mode sombre » en haut à droite,
   des caractères qui bougent doucement dans le fond.
2. Se connecter : menu à gauche avec [1] Accueil, [2] Ressources…, dossier « Activités » qui s'ouvre et se ferme,
   barre d'état tout en bas.
3. Ouvrir une activité : le menu devient une colonne étroite, les étapes 01, 02, 03… s'affichent à gauche,
   et un bouton **« [c] mes commentaires »** apparaît en bas à droite.
4. Cliquer ce bouton : une fenêtre s'ouvre avec la zone « Mes commentaires ». Écrire, puis « Sauvegarder »
   (dans la fenêtre ou en haut, c'est le même bouton). Échap ferme la fenêtre.
5. Sur téléphone : barre en haut avec le bouton menu (☰).
6. En cas de souci : remettre les anciens dossiers `css/`, `img/` et `js/` sauvegardés.

## 5. À savoir

- **Style** : inspiré des écrans de BIOS / DOS, en version moderne. Une seule police à chasse fixe
  (IBM Plex Mono), noir sur blanc cassé en mode clair, blanc sur noir en mode sombre, angles droits,
  cadres fins. Le rouge Saint-Alyre ne sert que pour les erreurs et quelques détails.
- **Commentaires** : la zone d'origine (`#console_remark`, avec le champ `name="remark"`) est *déplacée*
  dans la fenêtre, pas copiée. Elle reste reliée au formulaire `mainform` et s'enregistre exactement
  comme avant.
- **Raccourcis clavier** : 1 à 6 = rubriques du menu, t = thème, c = commentaires. Ils ne marchent pas
  pendant qu'on écrit dans un champ. Ils « cliquent » les vrais boutons, donc l'alerte
  « modifications non enregistrées » reste active.
- **Lisibilité** : les longs textes (cours, consignes) sont en IBM Plex Sans, un peu plus grands, avec des lignes
  de 70 à 80 caractères au maximum ; le menu, les boutons et le code restent en chasse fixe. Le texte posé
  directement sur le fond a un fond uni, pour que le fond animé ne le gêne jamais.
- **Fond animé** : très léger. Le motif de caractères est dessiné une seule fois puis déplacé par le navigateur
  (animation CSS, environ une case par seconde) ; la souris éclaire les caractères autour d'elle. Tout s'arrête
  quand l'onglet est caché, quand la fenêtre perd le focus et après 5 secondes sans souris ni clavier. Sur un
  ordinateur faible (2 cœurs ou moins, 2 Go ou moins) le motif ne bouge plus, seule la souris l'éclaire ; avec
  « réduire les animations », c'est une image fixe.
- **Bloc « Ma progression »** (accueil) : calculé dans le navigateur à partir des pourcentages déjà affichés
  sur les pages Activités, Python et Projets. L'élève doit les ouvrir une fois ; c'est propre à chaque navigateur.
- **Animations** : indicateur « [/] chargement » pendant le changement de page, confettis en caractères à
  l'ouverture d'une activité terminée ou quand toutes les étapes sont faites. Tout est coupé si l'appareil
  demande « réduire les animations ».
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
