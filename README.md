# Refonte NSI (Alkhwarizmique) — Version 5

**Toutes les pages de la version 5 sont en ligne et interactives ici : [https://nsi.shai.biz](https://nsi.shai.biz)**

Le lien ouvre directement l'accueil du site avec la version 5. On peut cliquer partout comme sur le vrai site : le menu de gauche (Accueil, Ressources, Activités, Python, Projets, Idées, Mon compte, Déconnexion), les activités et les projets, la console Python, les étapes d'une activité, la correction et la sauvegarde. Le mode clair / sombre, le menu rétractable et le bloc « Ma progression » de l'accueil fonctionnent aussi. C'est le moyen le plus simple de voir le rendu en conditions réelles avant de l'installer.

Pour comparer chaque page avec le site d'origine et copier les fichiers : [https://nsi.shai.biz/portail.html](https://nsi.shai.biz/portail.html)

## Ce que change la version 5

- Le logo Alkhwarizmique (portrait d'al-Khwârizmî) dans le menu, la connexion et l'inscription.
- Une barre latérale fixe à gauche, sur le modèle de kedge.notianote.fr, avec des icônes au trait.
- Le mode clair (palette crème, pierre, lavande et ardoise) et le mode sombre, au choix ou selon l'appareil.
- Un menu rétractable sur ordinateur.
- Un pied de menu avec le bouton de thème, la pastille de l'élève (initiales) et la déconnexion.
- Un bloc « Ma progression » sur l'accueil.

## Installation

Rien à modifier dans le PHP ni dans le HTML, et aucun nouveau fichier à ajouter sur le serveur :

1. Coller tout le contenu de [`refonte-v5.css`](./refonte-v5.css) à la fin de `css/team.css`.
2. Coller tout le contenu de [`refonte-v5.js`](./refonte-v5.js) à la fin de `js/app-events.js`.

Le détail est dans [`COPIER-COLLER.md`](./COPIER-COLLER.md).

## Contenu du dépôt

- `refonte-v5.css` et `refonte-v5.js` : les deux fichiers de la version 5.
- `pages/`, `pages-publiques/`, `css/`, `js/`, `img/` : copie des pages du site d'origine (données personnelles remplacées par des valeurs fictives).
- `preview/` : les pages publiées sur nsi.shai.biz. `preview/demo/demo-nav.js` sert uniquement à faire fonctionner les clics de la démonstration en ligne ; il ne faut pas l'installer sur le site du professeur.
