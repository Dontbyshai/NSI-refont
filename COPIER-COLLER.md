# Installer la refonte version 5 par simple copier-coller

Cette refonte ne demande **aucun code PHP ni HTML à modifier** et **aucun nouveau fichier obligatoire**. Tout le fonctionnement du site (formulaires, navigation, sauvegarde, console Python Skulpt, coloration Prism, menu mobile) reste identique.

Elle apporte :
- le **logo Alkhwarizmique** (portrait d'al-Khwârizmî + « Alkhwarizmique »), intégré directement dans le CSS ;
- le style calme inspiré de kedge.notianote.fr, avec la palette lavande / pierre / crème / ardoise ;
- des **icônes linéaires** unifiées (16 px, trait 1,5) dans le menu, la déconnexion, Sauvegarder, Exécuter, la correction et les flèches précédent / suivant ;
- le **mode clair et le mode sombre** (automatique selon l'appareil, ou au choix avec un bouton) ;
- un **menu latéral rétractable** sur ordinateur (mémorisé d'une page à l'autre) ;
- un bloc **« Ma progression »** sur la page d'accueil, façon tableau de bord.

Avant de commencer : faites une copie de sauvegarde de `css/team.css` et `js/app-events.js`.

---

## 1. Le style (obligatoire) : coller dans `css/team.css`

`css/team.css` est déjà la dernière feuille de style chargée sur toutes les pages.

1. Ouvrez `css/team.css` et allez tout en bas.
2. Copiez tout le contenu de `refonte-v5.css` et collez-le à la fin de `css/team.css`.
3. Enregistrez.

Sans JavaScript, le site a déjà le nouveau style, le logo v4, les icônes, et le mode sombre automatique si l'appareil est réglé en sombre.

## 2. Les boutons et la progression (conseillé) : coller dans `js/app-events.js`

`js/app-events.js` est déjà chargé sur toutes les pages, y compris la connexion et l'inscription.

1. Ouvrez `js/app-events.js` et allez tout en bas.
2. Copiez tout le contenu de `refonte-v5.js` et collez-le à la fin de `js/app-events.js`.
3. Enregistrez et rechargez le site (`Ctrl+F5` ou `Cmd+Shift+R`).

Ce script ajoute seulement des éléments d'affichage. Il ne touche ni aux formulaires, ni aux envois, ni aux fonctions existantes.

**Autre possibilité (1 nouveau fichier)** : déposer `refonte-v5.js` dans `js/` et ajouter dans l'en-tête, après `app-events.js` :
```html
<script src="js/refonte-v5.js" defer></script>
```

---

## Ce que fait chaque partie

| Élément | Sans JavaScript | Avec `refonte-v5.js` |
|---|---|---|
| Logo Alkhwarizmique (menu, connexion, inscription) | oui | oui |
| Icônes linéaires | oui | oui |
| Mode sombre automatique (réglage de l'appareil) | oui | oui |
| Bouton « Mode sombre / Mode clair » mémorisé | non | oui |
| Menu rétractable (rail d'icônes 72 px, infobulles) | non | oui |
| « Ma progression » sur l'accueil | non | oui |

### Ma progression
Sur les listes **Activités**, **Python** et **Projets**, le site indique déjà la progression de chaque activité (attribut `percent` des boutons). Le script la mémorise dans le navigateur de l'élève (`localStorage`) et l'affiche sur l'accueil : progression globale, activités terminées / en cours / à commencer, moyenne par rubrique et activités à reprendre. Aucune donnée n'est envoyée au serveur. Tant que l'élève n'a pas ouvert ces listes, l'accueil affiche une phrase qui l'invite à le faire.

### Menu rétractable
Le bouton à côté du logo replie le menu en rail d'icônes ; le portrait du logo reste visible. Au survol d'une icône, son nom apparaît. Sur téléphone, le menu hamburger existant est conservé.

---

### Pied du menu (mode sombre, compte, déconnexion)
Le bouton « Mode sombre / Mode clair », le bloc compte et la déconnexion sont calés en bas du menu, comme sur kedge.notianote.fr. La silhouette grise par défaut est remplacée par une pastille aux couleurs du thème : les initiales de l'élève si son nom est connu (« Bienvenue, … » sur l'accueil ou la page compte, mémorisé dans le navigateur), sinon une petite icône utilisateur au trait. Le nom s'affiche à côté, avec « Mon compte » en dessous. Le bouton de déconnexion a l'infobulle « Se déconnecter ». Sans JavaScript, la pastille affiche l'icône utilisateur et le texte « Mon compte ». Une photo personnelle, si l'élève en a une, est conservée.

## Revenir en arrière

Restaurez les copies de sauvegarde de `css/team.css` et `js/app-events.js` (ou supprimez les blocs collés à la fin).
