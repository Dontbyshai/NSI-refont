# Installer la refonte v2 par simple copier-coller

Cette refonte a été conçue pour que vous n'ayez **aucun code PHP ni HTML à modifier**, **aucune police à installer** et **aucun nouveau fichier obligatoire à créer**. Tout le fonctionnement du site (formulaires, navigation, sauvegarde, console Python Skulpt, coloration Prism, menu mobile) reste strictement identique.

---

## Méthode 1 — Zéro nouveau fichier (recommandée, 30 secondes)

Sur votre serveur, toutes les pages chargent déjà `css/team.css` en toute dernière feuille de style.

1. Faites une copie de sauvegarde de `css/team.css` (par exemple `css/team.css.bak`).
2. Ouvrez `css/team.css` et allez tout en bas du fichier.
3. Copiez l'intégralité du fichier `refonte-v2.css` de ce dépôt et collez-le à la fin de `css/team.css`.
4. Enregistrez et rechargez le site (`Ctrl+F5` ou `Cmd+Shift+R`).

C'est tout : **0 fichier ajouté, 0 balise modifiée.**

---

## Méthode 2 — Un seul fichier séparé (si vous préférez garder `team.css` intact)

1. Copiez le fichier `refonte-v2.css` dans votre dossier `css/`.
2. Dans votre gabarit d'en-tête HTML (là où est chargé `css/team.css`), ajoutez cette unique ligne juste après :

```html
<link rel="stylesheet" href="css/refonte-v2.css">
```

---

## Revenir en arrière

- **Méthode 1 :** restaurez `css/team.css.bak` (ou supprimez le bloc collé en bas de `css/team.css`).
- **Méthode 2 :** supprimez la ligne `<link>` ajoutée.

---

## Palette et principes utilisés

- **Crème (fond principal) :** `#FAF9ED`
- **Pierre (surface secondaire et bordures 1px) :** `#DFDFD6`
- **Ardoise (texte et chrome) :** `#555C63` / `#23272B`
- **Lavande (accent unique, contrasté AA) :** `#A393DC` / `#6151A6`
- **Zéro dépendance externe bloquante :** fonctionne aussi bien sur le réseau du lycée hors-ligne grâce à la pile typographique système (`SF Pro / Inter / Segoe UI` et `SF Mono / Menlo / Consolas`).
